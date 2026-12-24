// « Le Chat Géomètre » : programmer le chat pour repasser une figure.
//
// Trois morceaux, séparés exprès :
//   - `scratchVM.js`      exécute un programme et rend le tracé (sans DOM)
//   - `scratchScore.js`   compare ce tracé à la figure (sans DOM)
//   - `scratchAtelier.js` l'atelier de blocs à encoches, avec aimantation
// Ici on ne fait que les relier : la scène, la palette, le bouton Lancer.
//
// L'atelier est un VRAI atelier Scratch — des pièces qu'on tire, qui
// s'attirent, et une bouche de boucle qui s'ouvre. Une première version
// alignait les blocs dans une liste avec des fentes d'insertion : c'était
// jouable au doigt, mais ce n'était pas Scratch, et l'élève qui ouvre Scratch
// ensuite ne devait rien reconnaître. Le glisser-déposer est donc réécrit en
// événements pointeur, ce qui le rend utilisable au doigt sans rien perdre.

import { regTimeout } from '../timers.js';
import { hintBar, wireHint } from './choice.js';
import { createDemoCursor, createDemoGate, DEMO_SPEED, enUneBulle } from '../demoPointer.js';
import { executer, compterBlocs, contientBoucle, profondeurBoucles } from '../scratchVM.js';
import { comparerTrace, diagnostiquer, verifierExigences } from '../scratchScore.js';
import {
    cadreDeLaFigure, cadreLibre, pixelsParCarreau, DEMI_MINI, VUES_LIBRES, VUE_LIBRE_PAR_DEFAUT
} from '../scratchScene.js';
import { CHAT_SVG, CHAT_TAILLE } from './chatSvg.js';
import { Atelier, vignettePalette } from './scratchAtelier.js';
import { meneurDemo } from '../meneurDemo.js';
import { showModal } from '../../ui/modal.js';

const OUTILS = { compterBlocs, contientBoucle, profondeurBoucles };

/** Les pièces, dans le vocabulaire de Scratch. */
const MODELES = {
    chapeau: { type: 'chapeau', cat: 'events', libelle: 'quand ⚑ est cliqué', chapeau: true, champs: [], defauts: {} },
    avancer: { type: 'avancer', cat: 'motion', libelle: 'avancer de', unite: 'pas', champs: ['valeur'], defauts: { valeur: 50 } },
    droite: { type: 'droite', cat: 'motion', libelle: 'tourner ↻ de', unite: 'degrés', champs: ['valeur'], defauts: { valeur: 90 } },
    gauche: { type: 'gauche', cat: 'motion', libelle: 'tourner ↺ de', unite: 'degrés', champs: ['valeur'], defauts: { valeur: 90 } },
    orienter: { type: 'orienter', cat: 'motion', libelle: "s'orienter à", unite: 'degrés', champs: ['valeur'], defauts: { valeur: 90 } },
    allerA: { type: 'allerA', cat: 'motion', libelle: 'aller à x:', entre: 'y:', champs: ['valeur', 'valeur2'], defauts: { valeur: 0, valeur2: 0 } },
    stylo: { type: 'stylo', cat: 'pen', libelle: 'poser le stylo', champs: [], defauts: {} },
    leveStylo: { type: 'leveStylo', cat: 'pen', libelle: 'lever le stylo', champs: [], defauts: {} },
    repeter: { type: 'repeter', cat: 'control', libelle: 'répéter', unite: 'fois', champs: ['valeur'], defauts: { valeur: 4 }, bouche: true }
};

/** Sous cette hauteur de feuille, la phrase « Pas encore » tient sur une ligne : voir `dire`. */
const FEUILLE_COURTE_PX = 200;

/** Valeurs proposées d'un geste, plutôt qu'un clavier à sortir. */
const ANGLES = [30, 36, 45, 60, 72, 90, 120, 144, 180];
/**
 * LES LONGUEURS PROPOSÉES SE DISENT EN CARREAUX, puis se multiplient par ce que
 * vaut un carreau. Elles valaient 20, 50, 60… jusqu'à 240 pas : des nombres
 * choisis pour des figures de douze carreaux de côté, dont plusieurs (50, 70)
 * ne tombaient même pas sur une ligne quand le carreau valait vingt. Un élève
 * compte six carreaux : il doit trouver « 60 » (ou « 6 ») sous son doigt.
 */
const LONGUEURS_EN_CARREAUX = [1, 2, 3, 4, 5, 6, 7, 8, 10, 12];

const chatImg = new Image();
chatImg.src = CHAT_SVG;

export function mount(container, session, opts = {}) {
    let destroyed = false;
    let cursor = null;
    let item = null;
    let atelier = null;
    let anim = null;
    let traceCourante = [];
    // LE CHEMIN FAIT STYLO LEVÉ — dessiné en pointillés orange, jamais jugé.
    // Rémy : « et explique le lever de stylo ». Le chat qui se déplace sans
    // écrire ne laissait AUCUNE trace : l'élève voyait un trou dans le dessin
    // sans voir que le chat, lui, était bien passé par là.
    let cheminSansTrait = [];
    // Les « Lancer » qui n'ont pas encore repassé la figure, depuis qu'elle
    // est servie. Ils ne comptent pas : ils ne servent qu'à proposer de passer
    // la figure quand aucune aide n'est permise (voir `data-passer`).
    let ratesDeSuite = 0;

    // --- Rendu -------------------------------------------------------------

    function renderNext() {
        if (destroyed) return;
        item = session.next();
        traceCourante = []; cheminSansTrait = [];
        render();
    }

    function render() {
        const m = item.meta;
        if (atelier) { atelier.detruire(); atelier = null; }

        container.innerHTML = `
            <div class="sc-layout">
                <div class="sc-entete">
                    <span class="sc-niveau">${m.libre ? '✏️ Libre' : `Niveau ${m.niveau} / ${m.total}`}</span>
                    <b class="sc-titre">${m.titre}</b>
                    <!-- DANS L'EN-TÊTE, À CÔTÉ DU TITRE, et non dans la petite
                         pilule de l'atelier : c'est une aide qu'on cherche en
                         lisant la consigne, pas un réglage. -->
                    <button type="button" class="sc-emploi" data-emploi
                            aria-label="Comment manipuler les blocs"
                            ><b aria-hidden="true">?</b><span>Comment faire</span></button>
                    ${parleDuStylo(m) ? `<button type="button" class="sc-emploi sc-emploi--stylo" data-stylo
                            aria-label="Le stylo du chat, expliqué"
                            ><b aria-hidden="true">✏️</b><span>Le stylo</span></button>` : ''}
                </div>
                <p class="sc-consigne">${echapper(consigneCourte())}</p>
                <div class="sc-scene"><canvas class="sc-canvas"></canvas>
                    <p class="sc-verdict" data-verdict role="status" aria-live="polite"></p>${m.libre ? `
                    <div class="sc-vue" role="group" aria-label="Taille de la feuille">
                        <button type="button" class="btn-carre sc-vue-btn" data-vue="-1"
                                aria-label="Voir plus large" title="Voir plus large">−</button>
                        <button type="button" class="btn-carre sc-vue-btn" data-vue="1"
                                aria-label="Voir de plus près" title="Voir de plus près">+</button>
                    </div>` : ''}</div>
                <!-- PLUS DE BOUTON VALIDER SUR UNE FIGURE. Remy, 3 decembre :
                     enleve le bouton valider ; si le chat fait le bon parcours,
                     un message, et la figure suivante. C'est Lancer qui juge.
                     L'atelier libre garde J'ai fini : il n'a rien a repasser,
                     donc rien que Lancer puisse reconnaitre.
                     (Sans accents ni guillemets : ce commentaire vit dans un gabarit.) -->
                <div class="sc-actions">
                    <button type="button" class="sc-btn sc-btn--go" data-run>⚑ Lancer</button>
                    <button type="button" class="sc-btn" data-clear>↺ Effacer</button>
                    ${m.libre ? '<button type="button" class="sc-btn sc-btn--ok" data-valider>J’ai fini</button>' : ''}
                    ${!m.libre && !session.policy.hints ? '<button type="button" class="sc-btn" data-passer hidden>Passer cette figure</button>' : ''}
                </div>
                <div class="sc-studio">
                    <div class="sc-palette" data-palette aria-label="Blocs disponibles"></div>
                    <div class="sc-atelier" data-atelier>
                        <div class="sc-outils">
                            <button type="button" class="btn-carre sc-outil" data-zoom="-1"
                                    aria-label="Réduire les blocs">−</button>
                            <span class="sc-outil-val" data-zoomval>100%</span>
                            <button type="button" class="btn-carre sc-outil" data-zoom="1"
                                    aria-label="Agrandir les blocs">+</button>
                            <button type="button" class="btn-carre sc-outil" data-defaire
                                    aria-label="Annuler le dernier geste" title="Annuler">↶</button>
                            <button type="button" class="btn-carre sc-outil sc-outil--vider" data-vider
                                    aria-label="Tout enlever">🗑</button>
                        </div>
                    </div>
                </div>
                ${m.libre ? '' : hintBar(session)}
            </div>`;

        preparerScene();
        preparerAtelier();

        if (session.frozen) return;
        if (session.isDemo) { runDemo(); return; }

        ratesDeSuite = 0;
        container.querySelector('[data-run]').onclick = () => (anim ? arreterLeChat() : item.meta.libre ? lancer() : lancerEtJuger());
        container.querySelector('[data-clear]').onclick = () => {
            arreterLeChat();
            atelier.charger(item.meta.amorce || []);
            traceCourante = []; cheminSansTrait = []; dire(''); dessinerScene();
        };
        const fini = container.querySelector('[data-valider]');
        if (fini) fini.onclick = () => valider();
        const passer = container.querySelector('[data-passer]');
        if (passer) passer.onclick = () => passerLaFigure();
        container.querySelector('[data-emploi]').onclick = () => ouvrirLeModeDEmploi();
        const stylo = container.querySelector('[data-stylo]');
        if (stylo) stylo.onclick = () => ouvrirLeStylo();
        const verdict = container.querySelector('[data-verdict]');
        if (verdict) verdict.onclick = () => toucherLeVerdict();
        // LA PREMIÈRE FOIS, IL S'OUVRE TOUT SEUL — et sur la première figure
        // seulement. Rémy : « expliquer comment on manipule les blocs ». Un
        // élève de sixième qui n'a jamais vu Scratch ne cherche pas un bouton
        // « ? » : il regarde des pièces de couleur et attend. Ensuite le
        // bouton suffit, et l'on ne le lui remontre pas à chaque figure.
        if (!item.meta.libre && item.meta.niveau === 1 && !modeDEmploiDejaVu()) {
            noterLeModeDEmploi();
            ouvrirLeModeDEmploi();
        } else if (!item.meta.libre && parleDuStylo(item.meta) && !styloDejaVu()) {
            // LE STYLO S'EXPLIQUE TOUT SEUL LA PREMIÈRE FOIS QU'ON EN A BESOIN —
            // Rémy, 3 décembre : « et explique le lever de stylo ». Même règle
            // que le mode d'emploi : une fois, puis le bouton « ✏️ Le stylo ».
            noterLeStylo();
            ouvrirLeStylo();
        }
        container.querySelectorAll('[data-zoom]').forEach(b => {
            b.onclick = () => afficherZoom(atelier.regler(atelier.zoom + 0.15 * Number(b.dataset.zoom)));
        });
        container.querySelector('[data-defaire]').onclick = () => { arreterLeChat(); atelier.annuler(); };
        container.querySelector('[data-vider]').onclick = () => {
            arreterLeChat();
            atelier.vider();
            traceCourante = []; cheminSansTrait = []; dire(''); dessinerScene();
        };
        // « VOIR PLUS LARGE » ET « DE PLUS PRÈS », DANS L'ATELIER LIBRE
        // SEULEMENT. Là, rien n'est à repasser, donc rien ne dit où cadrer : le
        // cadre est fixe et c'est l'élève qui le change. Un carreau garde sa
        // valeur — c'est sa taille à l'écran qui bouge, et parce qu'on l'a
        // demandé.
        container.querySelectorAll('[data-vue]').forEach(b => {
            b.onclick = () => {
                vueLibre = Math.max(0, Math.min(VUES_LIBRES.length - 1, vueLibre - Number(b.dataset.vue)));
                cadrer(); dimensionner(); dessinerScene();
            };
        });
        wireHint(container, session);
    }

    function afficherZoom(z) {
        const el = container.querySelector('[data-zoomval]');
        if (el) el.textContent = `${Math.round(z * 100)}%`;
    }

    function consigneCourte() {
        const t = item.prompt.text;
        const sep = t.indexOf(' — ');
        return sep > 0 ? t.slice(sep + 3) : t;
    }

    // --- Atelier et palette -------------------------------------------------

    function preparerAtelier() {
        const hote = container.querySelector('[data-atelier]');
        const palette = container.querySelector('[data-palette]');
        // Une pièce Scratch fait ~110 px de large. Sur un écran de 390 px, la
        // palette et l'atelier côte à côte ne peuvent pas les porter à taille
        // réelle : on réduit l'ensemble plutôt que de raccourcir les libellés,
        // parce que c'est ce texte-là que l'élève retrouvera dans Scratch.
        const k = Math.max(0.62, Math.min(1, window.innerWidth / 780));
        // « avancer » NAÎT À CINQ CARREAUX — cinquante pas, ou cinq selon ce
        // que vaut le carreau de ce niveau. À cent pas, la pièce neuve sortait
        // de la feuille avant même qu'on ait touché son nombre.
        const u = Number(item.meta.carreau) === 1 ? 1 : 10;
        const modeles = { ...MODELES, avancer: { ...MODELES.avancer, defauts: { valeur: 5 * u } } };
        atelier = new Atelier(hote, palette, {
            modeles, echelle: k,
            onEditerNombre: editerNombre,
            // LE VERDICT S'EFFACE DÈS QU'ON RETOUCHE LE PROGRAMME : « Pas encore »
            // sous un programme qu'on vient de corriger dirait le contraire de
            // ce qui est vrai.
            onChange: () => dire('')
        });
        atelier.dimensionner();
        if (!preparerAtelier._resize) {
            preparerAtelier._resize = () => {
                if (atelier) atelier.dimensionner();
                // LA FENÊTRE A CHANGÉ : là, et là seulement, la scène a le
                // droit de reprendre sa taille. On lève le verrou, on mesure,
                // on le repose.
                deverrouillerLaScene(); dimensionner(); verrouillerLaScene(); redessiner();
            };
            window.addEventListener('resize', preparerAtelier._resize);
        }

        item.meta.palette.forEach(type => {
            palette.appendChild(vignettePalette(modeles[type], (t, e, dx, dy) => {
                // La pièce naît SOUS le doigt, dans l'atelier, et le
                // glissement continue sans rupture : on tire une pièce de la
                // palette exactement comme dans Scratch.
                const p = atelier.versAtelier(e);
                const bloc = atelier.creer(t, p.x - dx, p.y - dy);
                atelier.commencerGlisser(bloc, e, { neuf: true });
            }, k, (t) => { atelier.ajouterAuProgramme(atelier.creer(t, 0, 0)); atelier.changer(); }));
        });

        atelier.charger(item.meta.amorce || []);
        veillerSurLaPalette(palette);
    }

    /**
     * DIRE QU'IL Y A D'AUTRES BLOCS PLUS BAS.
     *
     * UN BALAYAGE DES 216 EXERCICES, sur un téléphone de 390 x 844 et au doigt,
     * n'a trouvé QU'UN SEUL écran où une commande nécessaire se cache sous son
     * cadre : celui-ci. La palette du Chat est une colonne de blocs sur 42 pour
     * cent d'une largeur de téléphone ; 81 pixels en dépassaient, et le bloc
     * « répéter 4 fois » était dedans.
     *
     * ATTEIGNABLE N'EST PAS VISIBLE, et c'est toute la question. Le balayage du
     * 27 septembre avait annoncé dix-sept boutons « sous la fenêtre » qui se
     * défilaient tous très bien, et la sonde avait été corrigée — à raison.
     * Mais un élève de sixième qui ne voit pas le bloc qu'on lui demande ne se
     * dit pas « il doit être plus bas » : il attend, ou il renonce.
     *
     * POURQUOI PAS UN SIMPLE DÉGRADÉ QUI EFFACE LE BAS : parce qu'il effacerait
     * justement le bloc qu'on veut montrer. On pose une flèche, hors du flux,
     * qui dit le geste ; elle disparaît dès qu'on a défilé.
     *
     * ELLE NE S'ALLUME QUE SI ELLE SERT. Sur un ordinateur, la palette tient
     * tout entière et l'indice ne doit jamais paraître : c'est la mesure du
     * débordement qui décide, pas la taille de l'écran.
     */
    function veillerSurLaPalette(palette) {
        if (!palette) return;
        const dire = () => {
            const reste = palette.scrollHeight - palette.clientHeight - palette.scrollTop;
            // Huit pixels : en dessous, c'est un arrondi de mise en page, pas
            // un bloc caché.
            palette.classList.toggle('sc-palette--encore', reste > 8);
        };
        palette.addEventListener('scroll', dire, { passive: true });
        // La palette se remplit et se redimensionne APRÈS ce branchement : on
        // remesure à chaque changement de taille plutôt que de parier sur un
        // délai. Sans cela l'indice restait allumé sur un ordinateur, où il n'a
        // rien à dire.
        if (window.ResizeObserver) {
            const oeil = new ResizeObserver(dire);
            oeil.observe(palette);
            palette._oeil = oeil;
        }
        dire();
    }

    // --- Le mode d'emploi des blocs -----------------------------------------
    //
    // RÉMY, 2 décembre : « expliquer comment on manipule les blocs ».
    //
    // CINQ GESTES, ET PAS UN COURS. Ce qu'un élève ne devine pas tout seul, ce
    // n'est pas ce que FAIT un bloc — c'est écrit dessus — mais comment on le
    // prend, où on le lâche, et comment on s'en débarrasse. Chaque geste est
    // montré avec la VRAIE pièce, celle qu'il a sous les yeux dans la palette :
    // un dessin « qui ressemble » lui ferait chercher autre chose.
    //
    // LE TEXTE NE DIT QUE CE QUE L'ATELIER FAIT VRAIMENT — chaque phrase a été
    // relue contre `scratchAtelier.js` : une pièce lâchée entre deux autres
    // s'insère (`chercherAimant`), la pile du dessous suit celle qu'on tire, et
    // la colonne de gauche devient une corbeille dès que la pièce en est sortie
    // une fois.
    const CLE_EMPLOI = 'atoutmath-chat-mode-emploi';
    function modeDEmploiDejaVu() {
        try { return window.localStorage.getItem(CLE_EMPLOI) === '1'; } catch (e) { return false; }
    }
    function noterLeModeDEmploi() {
        try { window.localStorage.setItem(CLE_EMPLOI, '1'); } catch (e) { /* stockage refusé : il se rouvrira, et c'est moins grave */ }
    }

    // ── LE STYLO DU CHAT, EXPLIQUÉ ─────────────────────────────────────────
    //
    // RÉMY, 3 décembre : « Rajoute encore des épreuves juste avec du dessin mais
    // sans tourner (et explique le lever de stylo) ». Le geste tient en une
    // phrase ; ce qui se comprend mal, c'est ce qu'on ne VOIT pas : le chat
    // stylo levé avance quand même. Trois choses le montrent désormais :
    //   · cette fenêtre, la première fois qu'une figure demande le stylo ;
    //   · sur la feuille, le chemin fait stylo levé, en POINTILLÉS ORANGE ;
    //   · dans le coin de la feuille, l'état du stylo, qui change pendant que
    //     le chat avance — « stylo posé », « stylo levé ».
    const CLE_STYLO = 'atoutmath-chat-stylo';
    function styloDejaVu() {
        try { return window.localStorage.getItem(CLE_STYLO) === '1'; } catch (e) { return false; }
    }
    function noterLeStylo() {
        try { window.localStorage.setItem(CLE_STYLO, '1'); } catch (e) { /* elle se rouvrira : c'est moins grave */ }
    }

    function ouvrirLeStylo() {
        const gestes = [
            { piece: 'leveStylo', titre: 'lever le stylo',
              texte: 'Le chat continue d\'avancer, mais il n\'écrit plus. Sur la feuille, son chemin sans trait se voit en pointillés orange.' },
            { piece: 'stylo', titre: 'poser le stylo',
              texte: 'Il écrit de nouveau, à partir de l\'endroit où il se trouve.' },
            { picto: '⚠️', titre: 'Il reste comme on l\'a laissé',
              texte: 'Un stylo levé reste levé jusqu\'à ce qu\'on le repose : sans « poser le stylo », la suite ne trace rien. Au départ, le coin de la feuille dit si le stylo est posé ou levé.' }
        ];
        const fenetre = showModal('Le stylo du chat', `
            <figure class="sc-stylo-figure">${dessinDuStylo()}
                <figcaption>Le chat avance tout droit du début à la fin. Il ne trace que là où son stylo est posé.</figcaption>
            </figure>
            <ol class="sc-emploi-liste">${gestes.map((g, i) => `
                <li class="sc-emploi-geste">
                    <span class="sc-emploi-image" data-geste-stylo="${i}" aria-hidden="true">${
        g.picto ? `<i class="sc-emploi-picto">${g.picto}</i>` : ''}</span>
                    <span class="sc-emploi-texte"><b>${echapper(g.titre)}</b>${echapper(g.texte)}</span>
                </li>`).join('')}
            </ol>
            <button type="button" class="sc-btn sc-btn--ok sc-emploi-ok" data-stylo-ok>J'ai compris</button>`);
        const racine = fenetre.element;
        if (!racine) return;
        gestes.forEach((g, i) => {
            if (!g.piece) return;
            const hote = racine.querySelector(`[data-geste-stylo="${i}"]`);
            const vignette = vignettePalette(MODELES[g.piece], () => { }, 0.82);
            vignette.tabIndex = -1;
            vignette.disabled = true;
            vignette.classList.add('sc-emploi-piece');
            if (hote) hote.appendChild(vignette);
        });
        const ok = racine.querySelector('[data-stylo-ok]');
        if (ok) { ok.onclick = () => fenetre.close(); ok.focus(); }
    }

    /**
     * UN TRAIT COUPÉ, DESSINÉ : posé, levé, posé. Le chemin du milieu est en
     * pointillés orange — exactement comme sur la feuille du chat, pour que
     * l'élève reconnaisse dans la scène ce qu'il vient de lire ici.
     */
    function dessinDuStylo() {
        const y = 34, c = 'currentColor';
        const grille = Array.from({ length: 10 }, (_, i) => `<line x1="${10 + i * 30}" y1="10" x2="${10 + i * 30}" y2="58" stroke="${c}" stroke-opacity=".18"/>`).join('')
            + [10, 34, 58].map(v => `<line x1="10" y1="${v}" x2="280" y2="${v}" stroke="${c}" stroke-opacity=".18"/>`).join('');
        // LES MOTS DANS LA COULEUR DU TEXTE, pas dans celle du trait : en thème
        // sombre, un indigo foncé sur le fond de la fenêtre ne se lit plus.
        const etiquette = (x, t, couleur) => `<text x="${x}" y="80" text-anchor="middle" font-size="12" font-weight="700" fill="${couleur}">${t}</text>`;
        return `<svg class="sc-stylo-dessin" viewBox="0 0 290 92" role="img"
                aria-label="Un trait, un trou en pointillés où le stylo est levé, puis un trait">
            ${grille}
            <line x1="10" y1="${y}" x2="100" y2="${y}" stroke="#4f46e5" stroke-width="5" stroke-linecap="round"/>
            <line x1="100" y1="${y}" x2="190" y2="${y}" stroke="#ea580c" stroke-width="2.5" stroke-dasharray="6 6"/>
            <line x1="190" y1="${y}" x2="250" y2="${y}" stroke="#4f46e5" stroke-width="5" stroke-linecap="round"/>
            <circle cx="262" cy="${y}" r="9" fill="#f97316"/>
            <path d="M267 ${y} l-8 -5 v10 z" fill="#fff"/>
            ${etiquette(55, 'stylo posé', c)}
            ${etiquette(145, 'stylo levé', c)}
            ${etiquette(220, 'stylo posé', c)}
        </svg>`;
    }

    function ouvrirLeModeDEmploi() {
        const u = Number(item.meta.carreau) === 1 ? 1 : 10;
        const modeles = { ...MODELES, avancer: { ...MODELES.avancer, defauts: { valeur: 6 * u } } };
        // DES PHRASES COURTES : les six gestes doivent tenir d'un seul regard,
        // sans faire défiler la fenêtre. La première version en disait plus, et
        // le premier geste — ajouter un bloc, celui dont tout dépend — se
        // retrouvait hors de vue à l'ouverture.
        const gestes = [
            { piece: 'avancer', titre: 'Ajouter un bloc',
              texte: 'Tire un bloc de la colonne de gauche et lâche-le sous le dernier bloc : il s\'accroche tout seul. Lâché entre deux blocs, il s\'y glisse.' },
            { piece: 'avancer', doigt: true, titre: 'Changer un nombre',
              texte: `Touche le nombre, puis choisis une valeur. 1 carreau vaut ${u} pas : 6 carreaux s'écrivent « avancer de ${6 * u} pas ».` },
            { piece: 'repeter', titre: 'Répéter',
              texte: 'Glisse des blocs DANS sa bouche : ils sont refaits autant de fois que le nombre le dit.' },
            { piece: 'leveStylo', titre: 'Lever et poser le stylo',
              texte: 'Stylo levé, le chat avance sans laisser de trait. « poser le stylo » le fait écrire de nouveau.' },
            { corbeille: true, titre: 'Enlever un bloc',
              texte: 'Tire-le jusqu\'à la colonne de gauche, qui devient une corbeille. Ceux du dessous partent avec lui. 🗑 enlève tout.' },
            { lancer: true, titre: 'Lancer, et recommencer',
              texte: '« ⚑ Lancer » joue ton programme. S\'il repasse exactement la figure, c\'est gagné : on passe à la suivante. Sinon, corrige et relance, autant de fois que tu veux.' }
        ];
        const fenetre = showModal('Les blocs, mode d\'emploi', `
            <ol class="sc-emploi-liste">${gestes.map((g, i) => `
                <li class="sc-emploi-geste">
                    <span class="sc-emploi-image" data-geste="${i}" aria-hidden="true">${
        g.corbeille ? '<i class="sc-emploi-picto">🗑</i>' : (g.lancer ? '<i class="sc-emploi-picto sc-emploi-picto--go">⚑</i>' : '')}</span>
                    <span class="sc-emploi-texte"><b>${echapper(g.titre)}</b>${echapper(g.texte)}</span>
                </li>`).join('')}
            </ol>
            <button type="button" class="sc-btn sc-btn--ok sc-emploi-ok" data-emploi-ok>J'ai compris</button>`);
        const racine = fenetre.element;
        if (!racine) return;
        gestes.forEach((g, i) => {
            if (!g.piece) return;
            const hote = racine.querySelector(`[data-geste="${i}"]`);
            if (!hote) return;
            const vignette = vignettePalette(modeles[g.piece], () => { }, 0.82);
            // Une image, pas un bouton : elle ne se prend pas, et le clavier
            // ne doit pas s'y arrêter.
            vignette.tabIndex = -1;
            vignette.disabled = true;
            vignette.classList.add('sc-emploi-piece');
            hote.appendChild(vignette);
            if (g.doigt) hote.insertAdjacentHTML('beforeend', '<i class="sc-emploi-doigt">👆</i>');
        });
        const ok = racine.querySelector('[data-emploi-ok]');
        // LE FOCUS SANS DÉFILEMENT : posé simplement, il amenait le bouton —
        // donc le BAS de la liste — sous les yeux, et la fenêtre s'ouvrait sur
        // le deuxième geste. Vu sur la première capture.
        if (ok) { ok.onclick = () => fenetre.close(); try { ok.focus({ preventScroll: true }); } catch (e) { /* pas de focus possible, tant pis */ } }
    }

    // --- Saisie d'un nombre -------------------------------------------------

    function editerNombre(piece, champ, ancre) {
        fermerPavé();
        const angle = ['droite', 'gauche', 'orienter'].includes(piece.type);
        const u = Number(item.meta.carreau) === 1 ? 1 : 10;
        const suggestions = angle ? ANGLES
            : piece.type === 'avancer' ? LONGUEURS_EN_CARREAUX.map(n => n * u) : [];
        const pop = document.createElement('div');
        pop.className = 'sc-pop';
        pop.innerHTML = `
            <div class="sc-pop-ligne"><input type="text" inputmode="decimal" class="sc-pop-champ"
                   value="${piece.valeurs[champ]}" aria-label="Valeur du bloc">
                <button type="button" class="sc-chip" data-signe aria-label="Changer le signe">+/−</button></div>
            <div class="sc-pop-chips">${suggestions.map(v =>
            `<button type="button" class="sc-chip" data-v="${v}">${v}</button>`).join('')}</div>
            <button type="button" class="sc-pop-ok">OK</button>`;
        document.body.appendChild(pop);
        placerPavé(pop, ancre);

        const champInput = pop.querySelector('.sc-pop-champ');
        const poser = () => {
            const n = parseFloat(String(champInput.value).replace(',', '.').replace('−', '-'));
            fermerPavé();
            if (Number.isFinite(n) && atelier) {
                piece.valeurs[champ] = n;
                piece.remonterMiseEnForme();
                atelier.changer();
            }
        };
        // QUITTER LE PAVÉ GARDE LE NOMBRE, comme dans Scratch. MESURÉ : « 120 »
        // tapé puis Lancer, sans passer par OK, et le chat avançait de 50.
        pop.garder = poser;
        // Le clavier « numérique » d'un iPhone n'a pas de signe moins : sans ce
        // bouton, « aller à −40 » ne s'y tapait pas.
        pop.querySelector('[data-signe]').onclick = () => { const v = champInput.value.trim(); champInput.value = /^[-−]/.test(v) ? v.slice(1) : `-${v}`; champInput.focus({ preventScroll: true }); };
        pop.querySelector('.sc-pop-ok').onclick = poser;
        champInput.onkeydown = (e) => { if (e.key === 'Enter') poser(); if (e.key === 'Escape') fermerPavé(); };
        pop.querySelectorAll('[data-v]').forEach(c => {
            c.onclick = () => { champInput.value = c.dataset.v; poser(); };
        });
        // LE FOYER SE DONNE UNE FOIS L'APPUI PASSÉ. Donné pendant, le navigateur
        // le reprenait aussitôt : mesuré, on cliquait 50, on tapait 80, Entrée —
        // et le bloc gardait 50. « Le nombre ne se change pas » venait de là.
        regTimeout(() => { if (champInput.isConnected) { champInput.focus({ preventScroll: true }); champInput.select(); } }, 0);
        regTimeout(() => document.addEventListener('pointerdown', fermerSiDehors, true), 0);
    }

    function fermerSiDehors(e) {
        const pop = document.querySelector('.sc-pop');
        if (pop && !pop.contains(e.target)) { if (pop.garder) pop.garder(); else fermerPavé(); }
    }

    function fermerPavé() {
        document.removeEventListener('pointerdown', fermerSiDehors, true);
        document.querySelectorAll('.sc-pop').forEach(p => p.remove());
    }

    function placerPavé(pop, ancre) {
        const r = ancre.getBoundingClientRect();
        const b = pop.getBoundingClientRect();
        const marge = 8;
        const left = Math.min(Math.max(marge, r.left + r.width / 2 - b.width / 2),
            window.innerWidth - b.width - marge);
        let top = r.bottom + 8;
        if (top + b.height > window.innerHeight - marge) top = Math.max(marge, r.top - b.height - 8);
        pop.style.left = `${Math.round(left)}px`;
        pop.style.top = `${Math.round(top)}px`;
    }

    // --- Scène --------------------------------------------------------------
    //
    // RÉMY, 2 décembre : « faire des carreaux plus grand et un carreau c'est
    // soit un pas, soit 10 pas […] j'ai l'impression que le dessin change quand
    // je lance le programme ». Les trois règles qui en sortent — le cadre se
    // décide sur la figure et ne bouge plus, un carreau vaut ce que le niveau
    // dit, un carreau mesure un nombre entier de pixels — sont écrites, et
    // mesurées, dans `core/scratchScene.js`. Ici on ne fait que dessiner.

    let cnv = null, ctx = null;
    let largeur = 0, hauteur = 0;      // la toile, en pixels CSS
    let carreau = 10;                  // ce que vaut un carreau, en pas : 10 ou 1
    let pxCarreau = 20;                // ce qu'il mesure à l'écran
    let echelle = 2;                   // pixels par pas
    let cadre = { demiCols: DEMI_MINI, demiRows: DEMI_MINI };
    let vueLibre = VUE_LIBRE_PAR_DEFAUT;

    /**
     * LE CADRE, DÉCIDÉ UNE FOIS PAR FIGURE.
     *
     * IL NE REGARDE PAS LE TRACÉ DE L'ÉLÈVE, et c'est tout le changement. Il le
     * regardait : « un élève qui écrit avancer de 300 doit voir son trait
     * sortir du carré, pas le voir disparaître ». L'intention était bonne, et
     * elle faisait rétrécir la figure de moitié au premier lancer raté — ce
     * que Rémy a vu. Un trait qui sort d'un cadre immobile se voit sortir ; et
     * une flèche dit où le chat est parti (`dessinerLaSortie`).
     */
    function cadrer() {
        carreau = Number(item.meta.carreau) === 1 ? 1 : 10;
        cadre = item.meta.libre
            ? cadreLibre(vueLibre)
            : cadreDeLaFigure(item.meta.figure, item.meta.depart, carreau);
    }

    function preparerScene() {
        cnv = container.querySelector('.sc-canvas');
        if (!cnv) return;
        ctx = cnv.getContext('2d');
        // POUR LES SONDES, ET POUR ELLES SEULES. La scène n'est que des pixels
        // sur une toile : sans cette porte, on ne peut pas savoir ce que vaut
        // un carreau ni combien il mesure — donc pas vérifier que le dessin ne
        // change pas quand on lance.
        cnv.mesure = () => ({
            carreau, echelle, pixelsParCarreau: pxCarreau, largeur, hauteur,
            // LA TAILLE À L'ÉCRAN, à comparer à celle du dessin : quand elles
            // diffèrent, la toile est étirée et les carreaux ne sont plus carrés.
            aLEcran: [Math.round(cnv.getBoundingClientRect().width), Math.round(cnv.getBoundingClientRect().height)],
            colonnes: 2 * cadre.demiCols, rangees: 2 * cadre.demiRows,
            niveau: item.meta.niveau, id: item.meta.id, depart: { ...item.meta.depart },
            trace: traceCourante.map(l => l.map(p => ({ x: Math.round(p.x * 100) / 100, y: Math.round(p.y * 100) / 100 }))),
            sorti: chatSorti, enCours: !!anim
        });
        vueLibre = VUE_LIBRE_PAR_DEFAUT;
        cadrer();
        dimensionner();
        verrouillerLaScene();
        veillerSurLaScene();
        if (chatImg.complete) dessinerScene();
        else chatImg.onload = () => { if (!destroyed) dessinerScene(); };
    }

    /**
     * LA TOILE PREND LA TAILLE DE SA BOÎTE — et la boîte ne dépend pas d'elle.
     *
     * C'ÉTAIT LA SECONDE CAUSE DU DESSIN QUI CHANGE : la toile était un carré
     * posé DANS le flux, la boîte prenait sa hauteur, et l'on mesurait la boîte
     * pour tailler la toile. Chaque mesure trouvait donc une boîte un peu plus
     * grande que la précédente — 14,4 px par carreau, puis 14,7 au premier
     * « Lancer », sur les douze figures. La toile est maintenant hors du flux
     * (voir `.sc-canvas` dans la feuille) : elle remplit la boîte et ne la
     * pousse plus.
     *
     * ET ELLE EST DESSINÉE À LA DENSITÉ DE L'ÉCRAN : un pixel de toile par
     * pixel CSS donnait des lignes baveuses sur une tablette, où il en faut
     * deux. Tout le reste du dessin compte en pixels CSS.
     */
    /**
     * UNE FOIS MESURÉE, LA SCÈNE GARDE SA HAUTEUR.
     *
     * LE TROISIÈME « DESSIN QUI CHANGE », trouvé en allant au bout du geste :
     * quand la carte de correction paraît (« Ce n'est pas ça »), la page se
     * resserre pour lui faire place. La scène, qui remplit maintenant sa boîte,
     * perdait la moitié de sa hauteur — et la toile, étirée sans être
     * redessinée, montrait des carreaux écrasés. Vu sur la capture : des
     * rectangles, et « 1 carreau = 10 pas » aplati.
     *
     * Avant ce changement, la toile avait une taille en pixels et tenait la
     * boîte ouverte ; on retrouve cette tenue-là, sans son défaut : la hauteur
     * est verrouillée après la mesure, et c'est le reste de la page qui cède.
     * Le verrou se lève quand la FENÊTRE change — une tablette qu'on tourne.
     */
    function verrouillerLaScene() {
        // LA HAUTEUR AVEC SA BORDURE : `min-height` compte la bordure, `hauteur`
        // ne la compte pas. Verrouillée sur `hauteur`, la boîte perdait ses
        // quatre pixels de bordure au premier resserrement — 575 puis 571.
        const boite = cnv && cnv.parentElement;
        if (boite && hauteur > 0) boite.style.minHeight = `${boite.offsetHeight}px`;
    }
    function deverrouillerLaScene() {
        if (cnv && cnv.parentElement) cnv.parentElement.style.minHeight = '';
    }

    /**
     * ET SI LA BOÎTE CHANGE QUAND MÊME, ON REDESSINE À SA TAILLE. Une toile
     * étirée par le style sans être redessinée déforme tout ce qu'elle porte :
     * mieux vaut un carreau d'un pixel de moins qu'un carreau qui n'est plus
     * carré.
     */
    let oeilDeLaScene = null;
    function veillerSurLaScene() {
        if (oeilDeLaScene) { oeilDeLaScene.disconnect(); oeilDeLaScene = null; }
        if (!window.ResizeObserver || !cnv || !cnv.parentElement) return;
        const boite = cnv.parentElement;
        oeilDeLaScene = new ResizeObserver(() => {
            if (destroyed || !cnv || !cnv.isConnected) return;
            if (Math.floor(boite.clientWidth) === largeur && Math.floor(boite.clientHeight) === hauteur) return;
            dimensionner();
            redessiner();
        });
        oeilDeLaScene.observe(boite);
    }

    /** Le chat tel qu'on l'a dessiné la dernière fois : c'est là qu'on le redessine. */
    let chatMontre = null;
    function redessiner() { dessinerScene(chatMontre || undefined); }

    function dimensionner() {
        if (!cnv || !cnv.parentElement) return;
        const boite = cnv.parentElement;
        largeur = Math.max(120, Math.floor(boite.clientWidth));
        hauteur = Math.max(120, Math.floor(boite.clientHeight));
        const densite = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
        cnv.width = Math.round(largeur * densite);
        cnv.height = Math.round(hauteur * densite);
        ctx.setTransform(densite, 0, 0, densite, 0, 0);
        pxCarreau = pixelsParCarreau(cadre, largeur, hauteur);
        echelle = pxCarreau / carreau;
    }

    /**
     * Repère de la machine (y vers le haut) → pixels de la toile (y vers le bas).
     *
     * L'ORIGINE EST ARRONDIE AU PIXEL, et un carreau mesure un nombre entier de
     * pixels : toutes les lignes du quadrillage tombent donc sur un pixel
     * entier. Le chat part d'un coin de carreau (son départ est un multiple du
     * carreau — voir `centrer` dans le générateur).
     */
    function versEcran(p) {
        return {
            x: Math.round(largeur / 2) + p.x * echelle,
            y: Math.round(hauteur / 2) - p.y * echelle
        };
    }

    function dessinerScene(chat) {
        if (!ctx || !cnv) return;
        chatMontre = chat || null;
        ctx.clearRect(0, 0, largeur, hauteur);

        // UN CARREAU = 10 PAS (OU 1), ET ON LE DIT.
        //
        // Sans échelle, « avancer de 60 » ne veut rien dire : l'élève tâtonne
        // au lieu de compter. Avec un carreau valant 10 pas, un côté de 6
        // carreaux se lit à l'œil et s'écrit « avancer de 60 ».
        //
        // Un SEUL trait pour toutes les lignes : une ligne forte tous les cinq
        // carreaux dessinait un second quadrillage par-dessus le premier, et
        // on ne savait plus lequel compter.
        //
        // LE QUADRILLAGE REMPLIT TOUTE LA TOILE, au-delà du cadre : la boîte
        // est souvent plus large que haute, et des bandes vides de chaque côté
        // feraient croire que la feuille s'arrête là.
        const cx = Math.round(largeur / 2), cy = Math.round(hauteur / 2);
        ctx.strokeStyle = 'rgba(100,116,139,.34)';
        ctx.lineWidth = 1;
        const colonnes = [], rangees = [];
        ctx.beginPath();
        for (let x = cx % pxCarreau; x <= largeur; x += pxCarreau) {
            colonnes.push(x);
            ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, hauteur);
        }
        for (let y = cy % pxCarreau; y <= hauteur; y += pxCarreau) {
            rangees.push(y);
            ctx.moveTo(0, y + 0.5); ctx.lineTo(largeur, y + 0.5);
        }
        ctx.stroke();

        // Gabarit pâle, tracé de l'élève par-dessus : on voit ce qui est
        // couvert et ce qui dépasse. Il suffit que le gabarit se distingue du
        // tracé, pas qu'il l'écrase — les carreaux dessous doivent se compter.
        const trait = Math.max(3, Math.min(7, pxCarreau * 0.16));
        tracer(item.meta.figure, 'rgba(99,102,241,.32)', trait * 1.7);
        // LE CHEMIN STYLO LEVÉ, SOUS LE TRACÉ : en pointillés orange, fins. Il
        // ne se confond ni avec la figure (pleine, pâle) ni avec le trait de
        // l'élève (plein, foncé) — et il n'est jamais comparé à la figure.
        if (cheminSansTrait.length) {
            const tiret = Math.max(4, Math.round(pxCarreau * 0.16));
            ctx.save();
            ctx.setLineDash([tiret, tiret]);
            tracer(cheminSansTrait, 'rgba(234,88,12,.85)', Math.max(2, trait * 0.45));
            ctx.restore();
        }
        tracer(traceCourante, '#4f46e5', trait);
        const ici = chat || { ...item.meta.depart };
        dessinerChat(ici);
        dessinerLaSortie(ici);
        if (parleDuStylo(item.meta)) {
            dessinerLeStylo(typeof ici.stylo === 'boolean' ? ici.stylo : !!item.meta.depart.stylo);
        }

        legendeCarreau(colonnes, rangees);
    }

    /**
     * L'ÉTAT DU STYLO, DANS LE COIN HAUT GAUCHE DE LA FEUILLE — et il change
     * pendant que le chat avance. Au repos, il dit l'état de DÉPART : c'est la
     * question qu'on se pose avant d'écrire la première ligne du programme
     * (« Le trait plus loin » part stylo posé, et c'est tout le piège).
     */
    function dessinerLeStylo(pose) {
        const txt = pose ? '✏️ stylo posé : il écrit' : '✋ stylo levé : il n\'écrit pas';
        ctx.save();
        ctx.font = `800 ${Math.max(11, Math.min(14, largeur * 0.034))}px 'Inter', sans-serif`;
        ctx.textBaseline = 'middle';
        const large = ctx.measureText(txt).width;
        ctx.fillStyle = pose ? 'rgba(238,242,255,.95)' : 'rgba(255,247,237,.95)';
        ctx.strokeStyle = pose ? 'rgba(79,70,229,.7)' : 'rgba(234,88,12,.8)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(8, 8, large + 16, 26, 13) : ctx.rect(8, 8, large + 16, 26);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = pose ? '#3730a3' : '#9a3412';
        ctx.fillText(txt, 16, 22);
        ctx.restore();
    }

    /**
     * Un carreau témoin dans un coin : l'échelle, montrée plutôt qu'écrite.
     *
     * Il est posé sur une VRAIE case du quadrillage. Un témoin d'échelle qui ne
     * coïncide pas avec ce qu'il mesure ne prouve rien.
     */
    function legendeCarreau(colonnes, rangees) {
        const pas = pxCarreau;
        const cols = (colonnes || []).filter(v => v >= 4 && v + pas <= largeur - 4);
        const bas = (rangees || []).filter(v => v + pas <= hauteur - 4).sort((a, b) => b - a);
        if (!cols.length || !bas.length) return;
        const y = bas[0];
        // Le coin le plus LIBRE des deux : le chat démarre parfois en bas à
        // gauche, et le témoin lui tombait dessus.
        const chat = versEcran({ ...(item.meta.depart || { x: 0, y: 0 }) });
        const gauche = cols[0], droite = cols[cols.length - 1];
        const loin = (v) => Math.abs(chat.x - (v + pas / 2)) + Math.abs(chat.y - (y + pas / 2));
        const aDroite = loin(droite) > loin(gauche);
        const x = aDroite ? droite : gauche;
        ctx.save();
        ctx.fillStyle = 'rgba(79,70,229,.14)';
        ctx.fillRect(x + 0.5, y + 0.5, pas, pas);
        ctx.strokeStyle = 'rgba(79,70,229,.8)'; ctx.lineWidth = 2;
        ctx.strokeRect(x + 0.5, y + 0.5, pas, pas);
        ctx.font = `800 ${Math.max(11, Math.min(15, largeur * 0.036))}px 'Inter', sans-serif`;
        ctx.textBaseline = 'middle';
        const txt = `1 carreau = ${carreau} pas`;
        const large = ctx.measureText(txt).width;
        // L'étiquette a son propre fond : posée sur le quadrillage, elle se
        // lisait à travers les lignes.
        const poser = (tx, alignADroite) => {
            const gx = alignADroite ? tx - large - 5 : tx - 5;
            ctx.fillStyle = 'rgba(248,250,252,.92)';
            ctx.fillRect(gx, y + pas / 2 - 11, large + 10, 22);
            ctx.fillStyle = '#334155';
            ctx.textAlign = alignADroite ? 'right' : 'left';
            ctx.fillText(txt, tx, y + pas / 2 + 1);
        };
        // L'étiquette se met du côté où il reste de la place.
        if (!aDroite && x + pas + 8 + large <= largeur - 4) poser(x + pas + 8, false);
        else if (x - 8 - large >= 4) poser(x - 8, true);
        else poser(Math.max(9, Math.min(largeur - large - 9, x)), false);
        ctx.restore();
    }

    function tracer(lignes, couleur, epaisseur) {
        ctx.strokeStyle = couleur; ctx.lineWidth = epaisseur;
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        for (const ligne of lignes || []) {
            if (!ligne || ligne.length < 2) continue;
            ctx.beginPath();
            ligne.forEach((p, i) => {
                const e = versEcran(p);
                if (i === 0) ctx.moveTo(e.x, e.y); else ctx.lineTo(e.x, e.y);
            });
            ctx.stroke();
        }
    }

    // Où se trouve le ventre du chat dans son dessin, en proportion de
    // l'image. Le stylo sort de LÀ, pas du centre du rectangle : centré, le
    // chat semblait écrire avec le museau, et le trait paraissait démarrer
    // devant lui au lieu de sous lui.
    const VENTRE = { x: 0.52, y: 0.74 };

    function dessinerChat(c) {
        if (!chatImg.complete || !chatImg.naturalWidth) return;
        const e = versEcran(c);
        // UN CARREAU ET DEMI DE HAUT, borné : assez grand pour qu'on voie où
        // il regarde, assez petit pour ne pas cacher le coin qu'il va tracer.
        const h = Math.max(26, Math.min(60, pxCarreau * 1.5));
        const w = h * (CHAT_TAILLE.w / CHAT_TAILLE.h);
        ctx.save();
        ctx.translate(e.x, e.y);
        ctx.rotate((c.dir - 90) * Math.PI / 180);   // le dessin regarde vers la droite
        ctx.drawImage(chatImg, -w * VENTRE.x, -h * VENTRE.y, w, h);
        ctx.restore();
    }

    /**
     * LE CHAT EST SORTI DE LA FEUILLE : ON DIT PAR OÙ.
     *
     * C'est ce qui remplace le recadrage. La scène ne bouge plus quand un
     * programme déborde — elle montre le trait qui sort, et, puisque le chat
     * n'est plus là pour dire où il est, une flèche sur le bord, tournée vers
     * lui. « avancer de 300 » se lit alors tout seul : c'était trop.
     */
    let chatSorti = false;
    function dessinerLaSortie(c) {
        const e = versEcran(c);
        chatSorti = e.x < -4 || e.x > largeur + 4 || e.y < -4 || e.y > hauteur + 4;
        if (!chatSorti) return;
        const m = 20;
        const x = Math.max(m, Math.min(largeur - m, e.x));
        const y = Math.max(m, Math.min(hauteur - m, e.y));
        const angle = Math.atan2(e.y - y, e.x - x);
        ctx.save();
        ctx.translate(x, y);
        ctx.fillStyle = '#f97316';
        ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
        ctx.rotate(angle);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(-5, -7); ctx.lineTo(-5, 7); ctx.closePath(); ctx.fill();
        ctx.restore();
        const txt = 'le chat est sorti de la feuille';
        ctx.save();
        ctx.font = `800 ${Math.max(11, Math.min(14, largeur * 0.034))}px 'Inter', sans-serif`;
        ctx.textBaseline = 'middle';
        const large = ctx.measureText(txt).width;
        const tx = Math.max(6, Math.min(largeur - large - 6, x - large / 2));
        const ty = y < hauteur / 2 ? y + 30 : y - 30;
        ctx.fillStyle = 'rgba(255,247,237,.95)';
        ctx.fillRect(tx - 5, ty - 11, large + 10, 22);
        ctx.fillStyle = '#9a3412';
        ctx.fillText(txt, tx, ty + 1);
        ctx.restore();
    }

    // --- Exécution animée ---------------------------------------------------

    /**
     * ARRÊTER, comme le bouton rouge de Scratch. « Lancer » devient « Arrêter »
     * pendant que le chat bouge : avant, rien n'arrêtait une boucle trop longue,
     * et « Effacer » enlevait les blocs pendant que le chat continuait.
     */
    let finir = null;
    function arreterLeChat() {
        if (!anim) return;
        cancelAnimationFrame(anim); anim = null;
        const f = finir; finir = null; direLeBouton();
        if (f) f(null);
    }
    function direLeBouton() {
        const b = container.querySelector('[data-run]');
        if (!b) return;
        b.textContent = anim ? '■ Arrêter' : '⚑ Lancer';
        b.classList.toggle('sc-btn--stop', !!anim);
    }

    function lancer() {
        if (destroyed || anim || !atelier) return null;
        const script = atelier.versScript();
        return animer(executer(script, item.meta.depart));
    }

    /**
     * Rejoue le déplacement pas à pas : c'est en VOYANT le chat tourner qu'on
     * comprend pourquoi l'angle est faux. Durée bornée — une rosace de 24
     * côtés ne doit pas demander une minute d'attente.
     */
    function animer(resultat) {
        // ON NE RECADRE PLUS, ET ON NE REMESURE PLUS RIEN ICI. Les deux lignes
        // qui se trouvaient là faisaient changer le dessin au moment précis où
        // l'élève le regarde — voir `cadrer` et `dimensionner`.
        return new Promise(rendre => {
            const resolve = (r) => { finir = null; direLeBouton(); rendre(r); };
            finir = rendre;
            const etapes = resultat.pas;
            if (!etapes.length) { traceCourante = []; dessinerScene(); resolve(resultat); return; }
            const duree = Math.max(700, Math.min(4000, etapes.length * 110));
            const parEtape = duree / etapes.length;
            let i = 0, depuis = { ...item.meta.depart };
            let courant = null, entame = false, t0 = performance.now();
            let entameLeve = false;
            traceCourante = []; cheminSansTrait = [];
            const nouveauTrait = (p) => { courant = [{ x: p.x, y: p.y }]; traceCourante.push(courant); };
            if (item.meta.depart.stylo) nouveauTrait(depuis);

            const image = (t) => {
                if (destroyed) { anim = null; resolve(resultat); return; }
                // PLUSIEURS BLOCS PAR IMAGE quand il le faut. Un seul au mieux, et
                // « répéter 360 » durait douze secondes : les quatre promises ne
                // tenaient pas.
                // Leur nombre se COMPTE d'abord : comparer l'heure à chaque tour
                // tournait sans fin sur un arrondi, et gelait l'onglet.
                const entiers = Math.min(etapes.length - 1 - i, Math.floor((t - t0) / parEtape));
                for (let n = 0; n < entiers; n++) { unPas(1, false); t0 += parEtape; }
                const k = Math.max(0, Math.min(1, (t - t0) / parEtape));
                unPas(k); if (k >= 1) t0 += parEtape;
                if (i < etapes.length) anim = requestAnimationFrame(image);
            };
            /** La part `k` de l'étape en cours ; à 1, elle est faite et l'on passe à la suivante. */
            const unPas = (k, dessine = true) => {
                const e = etapes[i];
                const trace = e.bloc.type === 'avancer' && e.stylo;
                const x = depuis.x + (e.x - depuis.x) * k;
                const y = depuis.y + (e.y - depuis.y) * k;
                if (trace) {
                    if (!courant) nouveauTrait(depuis);
                    // Un point mobile est POSÉ au premier passage puis déplacé :
                    // écraser le dernier point écrasait le début du trait.
                    if (!entame) { courant.push({ x, y }); entame = true; }
                    else courant[courant.length - 1] = { x, y };
                }
                // STYLO LEVÉ, LE CHAT AVANCE QUAND MÊME : on garde son chemin,
                // pour le montrer en pointillés. Voir `cheminSansTrait`.
                if ((e.bloc.type === 'avancer' || e.bloc.type === 'allerA') && !e.stylo) {
                    if (!entameLeve) { cheminSansTrait.push([{ x: depuis.x, y: depuis.y }, { x, y }]); entameLeve = true; }
                    else cheminSansTrait[cheminSansTrait.length - 1][1] = { x, y };
                }
                if (dessine) dessinerScene({ x, y, dir: e.dir, stylo: !!e.stylo });
                if (k >= 1) {
                    if (trace && courant) courant[courant.length - 1] = { x: e.x, y: e.y };
                    if (e.bloc.type === 'stylo') nouveauTrait(e);
                    if (e.bloc.type === 'leveStylo') courant = null;
                    if (e.bloc.type === 'allerA') { if (e.stylo) nouveauTrait(e); else courant = null; }
                    depuis = { x: e.x, y: e.y }; entame = false; entameLeve = false;
                    i++;
                    if (i >= etapes.length) {
                        anim = null;
                        traceCourante = traceCourante.filter(l => l && l.length > 1);
                        dessinerScene({ x: e.x, y: e.y, dir: e.dir, stylo: !!e.stylo });
                        resolve(resultat);
                    }
                }
            };
            anim = requestAnimationFrame(image); direLeBouton();
        });
    }

    // --- Le jugement, à chaque « Lancer » -------------------------------------
    //
    // RÉMY, 3 décembre : « enlève le bouton valider pour le chat géomètre. Si
    // le chat fait le bon parcours, un message pour dire que c'est bon et on
    // passe à la question suivante. »
    //
    // UN « LANCER » QUI NE REPASSE PAS LA FIGURE NE COMPTE PAS. C'était déjà la
    // règle : on essaie autant qu'on veut. Il dit seulement, sur la feuille, ce
    // qui ne va pas encore — la phrase que « Valider » réservait à la carte
    // d'erreur. Seul le programme qui repasse la figure part à la session.
    //
    // ET SANS AUCUNE AIDE PERMISE (une évaluation), il faut une sortie : sans
    // « Valider », une figure ratée ne se rendait plus, et l'on restait dessus
    // pour toujours — c'est le défaut que tests/sortiesDeSecours.test.mjs garde
    // ailleurs. « Passer cette figure » paraît alors au deuxième essai manqué.

    /** Ce que le tracé et le programme valent : `{ bon, message }`. */
    function juger(script, resultat) {
        if (!script.length) {
            return { bon: false, message: 'le programme est vide. Tire un bloc de la colonne de gauche et accroche-le sous le bloc jaune.' };
        }
        const juge = comparerTrace(resultat.traces, item.meta.figure, { carreau });
        if (!juge.reussi) {
            const styloOublie = resultat.traces.length === 0
                && resultat.pas.some(p => p.bloc.type === 'avancer');
            return { bon: false, message: diagnostiquer(juge, {
                rienTrace: resultat.traces.length === 0, styloOublie,
                // Combien de morceaux séparés : c'est ce qui dit « il fallait
                // lever le stylo » à qui a tout relié d'un seul trait.
                traits: resultat.traces.length, traitsVoulus: (item.meta.figure || []).length,
                // Le stylo se lève sur cette figure : un trait en trop peut être
                // un stylo resté posé. Voir `diagnostiquer`.
                stylo: parleDuStylo(item.meta)
            }) };
        }
        const message = verifierExigences(script, item.meta.exigences, OUTILS);
        return { bon: !message, message };
    }

    /**
     * La phrase sur la feuille : vide l'efface. `genre` : 'bon' ou 'pas-encore'.
     *
     * SUR UNE PETITE FEUILLE, UNE LIGNE. Rémy, 3 décembre : « oui fais le 3 ».
     * MESURÉ à 360 × 640 (tools/tmp/verdictPetit.mjs) : la feuille fait 130 px,
     * et « Pas encore » sur trois lignes en couvrait 63 % — le dessin qu'elle
     * commente disparaissait dessous. Sous 200 px de feuille, elle tient sur
     * une ligne et finit par « lire ▾ » : un doigt l'ouvre en entier. Partout,
     * un doigt sur la phrase ouverte la retire. Le texte entier reste dans la
     * page : un lecteur d'écran le lit en entier.
     */
    function dire(texte, genre = '') {
        const v = container.querySelector('[data-verdict]');
        if (!v) return;
        v.textContent = '';
        v.classList.remove('sc-verdict--court', 'sc-verdict--ouvert');
        v.dataset.genre = texte ? genre : '';
        if (!texte) return;
        const t = document.createElement('span');
        t.className = 'sc-verdict-texte';
        t.textContent = texte;
        v.appendChild(t);
        const scene = container.querySelector('.sc-scene');
        if (genre !== 'bon' && scene && scene.clientHeight < FEUILLE_COURTE_PX) {
            const plus = document.createElement('span');
            plus.className = 'sc-verdict-plus';
            plus.setAttribute('aria-hidden', 'true');
            plus.textContent = 'lire ▾';
            v.appendChild(plus);
            v.classList.add('sc-verdict--court');
        }
    }
    /** Un doigt sur la phrase : l'ouvrir si elle est pliée, la retirer sinon. */
    function toucherLeVerdict() {
        const v = container.querySelector('[data-verdict]');
        if (!v || !v.textContent) return;
        if (v.classList.contains('sc-verdict--court') && !v.classList.contains('sc-verdict--ouvert')) {
            v.classList.add('sc-verdict--ouvert');
        } else {
            dire('');
        }
    }

    async function lancerEtJuger() {
        if (destroyed || session.locked || !atelier || anim) return;
        const script = atelier.versScript();
        dire('');
        const resultat = await lancer();
        if (destroyed || !resultat || session.locked) return;
        const jugement = juger(script, resultat), bon = jugement.bon;
        // UNE COUPURE SE DIT : la machine s'arrête à vingt mille blocs, et le tracé inachevé se jugeait sans un mot.
        const message = resultat.debordement ? 'le programme est trop long : je me suis arrêté avant la fin. Regarde le nombre de tes boucles.' : jugement.message;
        if (bon) {
            dire('✓ C\'est bon : le chat a repassé la figure !', 'bon');
            const res = session.submit(item.answer, {});
            if (res.ignored) return;
            // SUR `done`, LE MOT DU NOYAU, et pas sur `correct` seul : voir
            // tests/questionQuiTourne.test.mjs. Ici les deux vont ensemble — on
            // ne soumet que le bon programme —, mais la règle vaut partout.
            res.dismissed.then(() => { if (!destroyed && (res.done || res.correct)) regTimeout(renderNext, 700); });
            return;
        }
        ratesDeSuite++;
        dire(`Pas encore : ${String(message || 'le tracé n\'est pas la figure.').replace(/^./, c => c.toLowerCase())}`, 'pas-encore');
        const passer = container.querySelector('[data-passer]');
        if (passer && ratesDeSuite >= 2) passer.hidden = false;
    }

    /** La sortie d'une évaluation : le programme tel qu'il est part, faux. */
    function passerLaFigure() {
        if (destroyed || session.locked || !atelier || anim) return;
        const script = atelier.versScript();
        const res = session.submit(resumer(script), {
            misconception: 'Figure passée. Regarde le chat la repasser avec le bon programme.'
        });
        if (res.ignored) return;
        res.dismissed.then(() => {
            if (destroyed) return;
            if (res.revealed || res.done) { montrerModele(); regTimeout(renderNext, 3400); }
        });
    }

    /**
     * « J'AI FINI », DANS L'ATELIER LIBRE SEULEMENT : rien n'y est à corriger.
     * On regarde le dessin une dernière fois et on clôt.
     */
    async function valider() {
        if (destroyed || session.locked || !atelier || !item.meta.libre) return;
        await lancer();
        if (destroyed) return;
        const res = session.submit(item.answer, {});
        if (!res.ignored) res.dismissed.then(() => { if (!destroyed) renderNext(); });
    }

    /** Rejoue la solution attendue : voir la réponse vaut mieux que la lire. */
    function montrerModele() {
        atelier.charger(item.meta.modele);
        lancer();
    }

    function resumer(s) {
        if (!s.length) return '(programme vide)';
        return s.map(b => {
            const m = MODELES[b.type];
            const v = m.champs.length ? ` ${b.valeur}` : '';
            return b.corps ? `${m.libelle}${v} [${resumer(b.corps)}]` : `${m.libelle}${v}`;
        }).join(', ');
    }

    // --- Démonstration ------------------------------------------------------

    async function runDemo() {
        if (!cursor) cursor = createDemoCursor();
        cursor.protegerZone(container.querySelector('.sc-scene'));
        const gate = createDemoGate(container.querySelector('.sc-layout') || container);
        const robot = meneurDemo(cursor, gate, () => !destroyed, null, { garderPointeur: true });
        const fin = () => robot.fin();
        const m = item.meta;

        if (!await robot.pause(700)) return fin();
        if (!await robot.tour()) return fin();
        cursor.say(m.libre
            ? 'Ici, rien à repasser : on dessine ce qu\'on veut. Je te montre un programme.'
            : `On doit repasser ${m.titre.toLowerCase()}. Je vais écrire le programme du chat.`,
            container.querySelector('.sc-scene'));
        if (!await robot.pause(1600)) return fin();

        // Le robot POSE les pièces une par une, en disant pourquoi : c'est la
        // seule façon de transmettre « 360 divisé par le nombre de côtés ».
        for (let i = 0; i < m.modele.length; i++) {
            if (!await robot.tour()) return fin();
            atelier.charger(m.modele.slice(0, i + 1));
            const phrase = commenter(m.modele[i], m);
            const derniere = [...container.querySelectorAll('.sc-piece--vive')].pop();
            if (phrase) cursor.say(phrase, derniere);
            if (!await robot.pause(900)) return fin();
        }

        if (!await robot.tour()) return fin();
        const btn = container.querySelector('[data-run]');
        cursor.say(item.meta.libre
            ? 'Et je lance : regarde ce que ce petit programme dessine.'
            : 'Et je lance : le chat repasse la figure.', btn);
        if (btn && !await cursor.tap(btn, 700)) return fin();
        await lancer();
        if (destroyed) return fin();
        cursor.say(enUneBulle(item.explanation, 'Le chat a refait la figure : le programme est bon.'), container.querySelector('.sc-scene'));
        if (!await robot.pause(DEMO_SPEED.between + 1400)) return fin();
        fin();
        renderNext();
    }

    /** Ce que le robot dit en posant une pièce — seulement quand ça apprend. */
    function commenter(bloc, m) {
        const cotes = m.id === 'triangle' ? 3 : m.id === 'hexagone' ? 6 : m.id === 'octogone' ? 8 : 0;
        switch (bloc.type) {
            case 'repeter':
                return cotes
                    ? `La figure a ${cotes} côtés identiques : je répète ${bloc.valeur} fois au lieu de tout réécrire.`
                    : `Ce qui se répète va DANS la boucle : je le répète ${bloc.valeur} fois.`;
            case 'droite':
            case 'gauche':
                if (cotes) return `Le chat fait un tour complet, 360°, en ${cotes} coins : 360 ÷ ${cotes} = ${bloc.valeur}°.`;
                return `Je tourne de ${bloc.valeur}° — le chat pivote sur place, il ne trace rien.`;
            case 'avancer': return `J'avance de ${bloc.valeur} pas : ça, ça trace.`;
            case 'stylo': return 'Je pose le stylo, sinon le chat se promène sans rien écrire.';
            case 'leveStylo': return 'Je lève le stylo pour me déplacer sans laisser de trait.';
            case 'allerA': return `Je saute au point (${bloc.valeur} ; ${bloc.valeur2}).`;
            default: return null;
        }
    }

    /** La figure se sert-elle du stylo ? C'est là qu'on l'explique, et seulement là. */
    function parleDuStylo(m) {
        return !!m && ((m.palette || []).includes('leveStylo') || (m.depart && m.depart.stylo === false));
    }

    function echapper(s) {
        return String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
    }

    renderNext();

    return {
        showNext: renderNext,
        showPrevious() { if (session.rewind()) renderNext(); },
        // POUR LES SONDES : poser un programme dans l'atelier, comme le ferait
        // un élève bloc après bloc. Glisser vingt pièces au doigt dans une
        // sonde mesurerait le glisser, pas ce que « Lancer » en fait.
        poserLeProgramme(script) { if (atelier) { atelier.charger(script || []); dire(''); } },
        pause() { if (anim) { cancelAnimationFrame(anim); anim = null; direLeBouton(); } },
        destroy() {
            destroyed = true;
            if (anim) { cancelAnimationFrame(anim); anim = null; }
            const pal = container.querySelector('[data-palette]');
            if (pal && pal._oeil) { pal._oeil.disconnect(); pal._oeil = null; }
            if (oeilDeLaScene) { oeilDeLaScene.disconnect(); oeilDeLaScene = null; }
            if (preparerAtelier._resize) {
                window.removeEventListener('resize', preparerAtelier._resize);
                preparerAtelier._resize = null;
            }
            fermerPavé();
            if (atelier) { atelier.detruire(); atelier = null; }
            if (cursor) { cursor.destroy(); cursor = null; }
            container.innerHTML = '';
            session.finish();
        }
    };
}
