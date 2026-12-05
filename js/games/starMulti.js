// STAR MULTI 3D — ce qui relie le jeu de Rémy au logiciel.
//
// ───────────────────────────────────────────────────────────────────────────
//
// RÉMY, 4 décembre : « intègre moi cela et permet le multi joueur, toujours
// sur du calcul ». Le jeu lui-même est dans starMultiMoteur.js, porté tel
// qu'il l'a apporté ; ce fichier fait le reste :
//
//   · LES RÉGLAGES VIENNENT DU CATALOGUE (tables, mode, vitesse, vagues) : la
//     carte de configuration de la page d'origine est cachée. Dans un
//     parcours, c'est le professeur qui règle, pas l'élève — un élève qui
//     choisit « 2 à 5 » dans une séance réglée sur « 6 à 9 » ne ferait pas le
//     travail donné.
//   · CHAQUE CALCUL REMONTE AU CARNET : un vaisseau égal abattu est juste, un
//     vaisseau qui ne l'est pas, une mauvaise porte, ou un vaisseau égal
//     laissé passer sont faux — avec le calcul, la réponse donnée et l'attendue.
//   · LA DÉMONSTRATION SE JOUE TOUTE SEULE : un pilote vise les vaisseaux
//     égaux et prend la bonne porte.
//   · LE MULTIJOUEUR DE LA CLASSE (`params.classe`) : chacun pilote son
//     chasseur et calcule ses cibles ; chaque calcul juste compte pour son
//     escadron, les Bleus ou les Orange. Voir `ouvrirLEscadronDeClasse` dans
//     ui/escadronDeClasseUI.js, et le serveur dans api/lib/jeu.php.

import { BaseGame } from '../core/BaseGame.js';
import { STYLE_STAR, GABARIT_STAR, StarMulti3DApp } from './starMultiMoteur.js';

/** Les trois façons de jouer, telles que la page d'origine les nomme. */
export const MODES_STAR = {
    mixed: 'Campagne mixte — escadrons, tirs et portes',
    hostile: 'Assaut armé — les ennemis tirent',
    gates: 'Portes de multiplication seulement'
};
export const VITESSES_STAR = { cadet: 'Cadet', pilote: 'Pilote', as: 'As' };
/** Les deux escadrons de la classe — les mêmes équipes que le plateau. */
export const ESCADRONS = ['Les Bleus', 'Les Orange'];

/**
 * CE QUE LE LOGICIEL AJOUTE AUX STYLES DU JEU — et seulement cela.
 *
 * LA CARTE DE CONFIGURATION SE CACHE : voir l'en-tête. Les deux boutons
 * « Configurer les tables » et « Changer les tables » partent avec elle : ils
 * rouvraient une carte qui n'existe plus.
 *
 * (Sans accent grave dans ce gabarit : il fermerait la chaîne.)
 */
const RETOUCHES = `
    .cfg-card, .two-col-cfg, #menuPauseBtn, #menuEndBtn { display: none !important; }
    .hud-chip.equipes { background: rgba(15, 23, 42, .92); border-color: rgba(253, 224, 71, .55); color: #f8fafc; }
    .hud-chip.equipes b { font-weight: 900; }
    .hud-chip.equipes .eq0 { color: #7dd3fc; }
    .hud-chip.equipes .eq1 { color: #fdba74; }
    .hud-chip.equipes .moi { text-decoration: underline; text-underline-offset: 3px; }
    .sm-fermer { margin-top: 2px; }
    .sm-resultat { text-align: center; font-weight: 800; font-size: 1rem; line-height: 1.4; }

    /* AU DOIGT, DES BOUTONS QU'ON ATTEINT. La page d'origine les faisait de
       30 px de haut, pour une souris. */
    @media (pointer: coarse) { .hud-btn { height: 40px; } }

    /* SUR UN TÉLÉPHONE, RIEN NE DÉPASSE. REGARDÉ à 390 px : le bouton du son
       sortait du bandeau du haut, et « Auto-Tir » de la barre du bas. Le
       bandeau se resserre ; la barre du bas passe sur deux lignes — la phrase
       de correction au-dessus, qui est ce qu'on lit, et les trois boutons
       dessous, à parts égales. */
    @media (max-width: 560px) {
      #hud { padding: 0 6px; gap: 4px; }
      #hud .hud-group { gap: 4px; }
      #hud .hud-btn { padding: 0 8px; }
      #hudScoreChip { padding: 0 6px; }
      .objective-banner { min-width: 0; flex: 1 1 auto; padding-left: 8px; padding-right: 8px; }
      #objectiveMainText { font-size: .9rem; white-space: nowrap; }
      #objectiveDots { display: none; }
      .shields-box { gap: 1px; padding: 0 4px; }
      .shield-pip { width: 12px; height: 12px; }
      #bottomDock { height: auto; max-height: none; flex-wrap: wrap; padding: 4px 6px; gap: 4px; }
      #pedagogicalBanner { order: -1; flex: 1 1 100%; white-space: normal; font-size: .7rem; line-height: 1.25; }
      .dock-controls { flex: 1 1 100%; min-width: 0; }
      .dock-controls .hud-btn { overflow: hidden; text-overflow: ellipsis; }
      .dock-controls .hud-btn { flex: 1 1 0; min-width: 0; justify-content: center; padding: 0 4px; font-size: .68rem; }
      #bonusesRack:empty { display: none; }
    }
`;

const tablesDe = (params) => {
    const t = (Array.isArray(params.tables) ? params.tables : [])
        .map(Number).filter((n) => n >= 2 && n <= 12);
    return t.length ? t : [2, 3, 4, 5, 6, 7, 8, 9, 10];
};

const echapper = (s) => String(s === undefined || s === null ? '' : s)
    .replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export class StarMulti extends BaseGame {
    constructor(container, isDemo, params) {
        super(container, isDemo, params, 'star-multi');
        // LE JEU AVANCE TOUT SEUL : une carte de correction qui attendrait un
        // clic laisserait les vaisseaux arriver derrière elle. La correction est
        // écrite dans le jeu, sous le cockpit, et s'en va.
        this.tempsReel = true;
        this.classe = this.params.classe && typeof this.params.classe === 'object' ? this.params.classe : null;
        this.justes = 0;
        this.fautes = 0;
    }

    render() {
        const hote = document.createElement('div');
        hote.className = 'sm-hote';
        hote.style.cssText = 'position:relative;width:100%;height:100%;min-height:340px;';
        this.container.appendChild(hote);
        // UNE RACINE D'OMBRE : les styles du jeu n'en sortent pas, ceux du
        // logiciel n'y entrent pas. Voir l'en-tête de starMultiMoteur.js.
        const racine = hote.attachShadow({ mode: 'open' });
        racine.innerHTML = `<style>${STYLE_STAR}${RETOUCHES}</style><div class="sm-app">${GABARIT_STAR}</div>`;
        this.racine = racine;
        // POUR LES SONDES, ET POUR ELLES SEULES : l'écran de classe ne rend pas
        // la partie (`ouvrirLEscadronDeClasse` n'en donne que les gestes), et
        // tools/sondeStarDeClasse.mjs doit pouvoir confier le chasseur au pilote
        // automatique pour que des calculs justes partent vraiment.
        hote.jeuStar = this;

        const app = new StarMulti3DApp(racine, {
            surReponse: (r) => this.rapporter(r),
            autopilote: !!this.isDemo,
            // LA DÉMONSTRATION NE FINIT PAS NON PLUS : elle tourne tant qu'on
            // la regarde, comme la mission de classe.
            sansFin: !!this.classe || !!this.isDemo
        });
        this.app = app;
        app.selectedTables = tablesDe(this.params);
        app.refreshTableButtons();
        app.missionMode = MODES_STAR[this.params.mode] ? this.params.mode : 'mixed';
        app.speedMode = VITESSES_STAR[this.params.vitesse] ? this.params.vitesse : 'pilote';
        const vagues = Math.round(Number(this.params.vagues) || 12);
        app.totalWaves = (this.classe || this.isDemo) ? Infinity : Math.max(3, Math.min(40, vagues));
        app.startLoop();

        // L'ACCUEIL DIT LES GESTES DE L'APPAREIL : « Souris » et « Clic droit »
        // ne veulent rien dire sur une tablette, où l'on vise du doigt.
        const bande = racine.querySelector('.controls-strip');
        if (bande && typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches) {
            bande.innerHTML = '<span>👆 <strong>Glisse le doigt :</strong> tu vises</span>'
                + '<span>🔫 <strong>Touche l\'écran :</strong> tu tires</span>'
                + '<span>🔄 <strong>Tonneau</strong> et 💥 <strong>Nova :</strong> les boutons du bas</span>';
        }

        if (this.isDemo) {
            app.startMission(false);
            app.setFeedback('neutral', 'Démonstration : le pilote vise les vaisseaux égaux à la cible, et passe la bonne porte.');
        } else if (this.classe) {
            this.preparerLaClasse();
        }
    }

    // Tout part de render() et du bouton « Décoller » de la page d'origine.
    runDemoSequence() { }
    startGameLoop() { }

    /**
     * UN CALCUL, AU CARNET DE L'ÉLÈVE.
     *
     * LA COMPÉTENCE EST LA TABLE DU CALCUL : « 7 × 8 » range la réponse dans
     * la table de 7 — la plus petite des deux quand l'une dépasse dix, pour
     * qu'un « 12 × 4 » aille dans la table de 4 qui existe.
     */
    rapporter(r) {
        if (this.isDemo) return;
        // UNE ERREUR, UNE FOIS. Une rafale de lasers sur le même faux vaisseau
        // le touche trois fois : le jeu retire trois boucliers (c'est sa règle),
        // mais le carnet écrivait trois fois « 8 × 2 vaut 24 ? » — MESURÉ. C'est
        // une seule décision de l'élève, donc une seule ligne.
        if (!r.juste) {
            const cle = `${this.app ? this.app.waveIndex : 0}|${r.quoi}|${r.donne}`;
            this.dejaDits = this.dejaDits || new Set();
            if (this.dejaDits.has(cle)) return;
            this.dejaDits.add(cle);
        }
        if (r.juste) this.justes++; else this.fautes++;
        // LA MISSION DE CLASSE NE S'ÉCRIT PAS AU CARNET : elle n'est l'étape
        // d'aucun parcours, comme la course de karts de la classe. Ses calculs
        // comptent pour l'escadron — voir `etatDeClasse`.
        if (this.classe) return;
        const f = r.fait || {};
        const a = Number(f.a) || 0, b = Number(f.b) || 0;
        const table = a >= 2 && a <= 10 ? a : (b >= 2 && b <= 10 ? b : Math.min(a, b));
        const concept = table ? `mult:${table}` : null;
        const questionText = r.quoi === 'porte' ? `${r.calcul} = ?` : `Quel calcul vaut ${r.cible} ?`;
        if (r.juste) {
            this.onCorrectAnswer(null, concept, { questionText, given: r.donne, expected: r.attendu });
        } else {
            this.onWrongAnswer(null, {
                concept, questionText, input: r.donne, expected: r.attendu,
                // LE JEU ÉCRIT LUI-MÊME SA CORRECTION, sous le cockpit : une
                // carte pleine largeur posée sur une partie qui tourne ne se lit pas.
                silencieux: true
            });
        }
    }

    /* ────────────────────────── LA CLASSE ───────────────────────────────── */

    /**
     * AVANT LE DÉPART : la page d'accueil du jeu se cache, le décor défile, et
     * le bandeau dit quand on part. C'est `partirA` qui lance la mission, à
     * l'heure du serveur — la même pour toute la classe.
     */
    preparerLaClasse() {
        const q = (id) => this.racine.getElementById(id);
        q('startModal').classList.add('hidden');
        const groupe = this.racine.querySelector('#hud .hud-group');
        if (groupe) {
            const puce = document.createElement('span');
            puce.id = 'hudEquipes';
            puce.className = 'hud-chip equipes';
            puce.setAttribute('aria-live', 'polite');
            groupe.appendChild(puce);
        }
        this.peindreLesEscadrons();
        this.app.setFeedback('neutral', 'La mission de la classe va commencer. Chaque calcul juste compte pour ton escadron !');
    }

    /** Partir à cette heure (en millisecondes de CETTE tablette). */
    partirA(ms) {
        if (!this.classe || this.parti || this.finie) return;
        this.heureDuDepart = ms;
        if (this.minuteurDepart) return;
        const tic = () => {
            if (this.finie || !this.app || this.app.arrete) return;
            const reste = Math.ceil((this.heureDuDepart - Date.now()) / 1000);
            if (reste > 0) {
                this.app.setFeedback('neutral', `Décollage dans ${reste}… Chaque calcul juste compte pour ton escadron !`);
                this.minuteurDepart = setTimeout(tic, 250);
                return;
            }
            this.minuteurDepart = null;
            this.parti = true;
            this.app.startMission(false);
        };
        tic();
    }

    /**
     * FINIR À CETTE HEURE, sans attendre le serveur. L'heure de fin est connue
     * dès le premier battement : une tablette qui perd le réseau à la dernière
     * minute finit quand même avec les autres, et dit son bilan.
     */
    finirA(ms) {
        if (!this.classe || this.finie) return;
        if (this.minuteurFin) clearTimeout(this.minuteurFin);
        this.minuteurFin = setTimeout(() => {
            this.minuteurFin = null;
            this.finDeLaClasse();
            if (this.classe.surLaFin) this.classe.surLaFin();
        }, Math.max(0, ms - Date.now()));
    }

    auDepart() { return !!this.classe && !this.parti; }

    /** Ce que la tablette envoie : ses calculs justes, qui font le score de l'escadron. */
    etatDeClasse() {
        return { x: 0, y: 0, nombre: 0, points: this.justes, malus: 0 };
    }

    /** Les nouvelles de la classe : le score des deux escadrons, et le mien. */
    recevoirLeMonde(monde) {
        if (!monde) return;
        if (Array.isArray(monde.scores)) this.scores = monde.scores.map((n) => Math.max(0, Number(n) || 0));
        if (monde.moi && (monde.moi.equipe === 0 || monde.moi.equipe === 1)) this.monEscadron = monde.moi.equipe;
        this.peindreLesEscadrons();
        // LES DERNIERS SCORES ARRIVENT APRÈS LA FIN — ceux des calculs justes
        // envoyés au dernier battement de chaque tablette. Le bilan les suit.
        if (this.finie) this.peindreLeResultat();
    }

    peindreLesEscadrons() {
        const puce = this.racine && this.racine.getElementById('hudEquipes');
        if (!puce) return;
        const s = this.scores || [0, 0];
        const moi = this.monEscadron;
        puce.innerHTML = [0, 1].map((i) => `<b class="eq${i}${i === moi ? ' moi' : ''}">${i === 0 ? '🔵' : '🟠'} ${s[i]}</b>`).join(' · ');
        puce.title = moi === 0 || moi === 1 ? `Tu voles avec ${ESCADRONS[moi]}` : 'Les deux escadrons';
    }

    /**
     * LA FIN DE LA MISSION DE CLASSE : le bilan du jeu, et le résultat des
     * escadrons au-dessus. Ni « Rejouer » ni « Réviser » : c'est le professeur
     * qui relance, pour tout le monde — on ferme.
     */
    finDeLaClasse() {
        if (!this.classe || this.finie) return;
        this.finie = true;
        if (this.minuteurDepart) { clearTimeout(this.minuteurDepart); this.minuteurDepart = null; }
        const app = this.app;
        if (!app || app.arrete) return;
        app.options.sansFin = false;
        app.finishMission(true);
        const q = (id) => this.racine.getElementById(id);
        ['reviewBtn', 'replayBtn'].forEach((id) => { const b = q(id); if (b) b.classList.add('hidden'); });
        q('repTitle').textContent = 'Fin de la mission';
        // LA PRÉCISION SUR LES DÉCISIONS, ET NON SUR LES TIRS. Le jeu d'origine
        // divise les vaisseaux égaux touchés par les tirs : qui ne tire jamais
        // lit « 100 % » et trois étoiles. REGARDÉ sur le bilan de Sam, qui
        // n'avait touché à rien — 1 calcul juste, 4 vaisseaux laissés passer,
        // « Précision 100 % ⭐⭐⭐ ». En classe, on compte ce qu'il a décidé :
        // juste, faux, ou laissé passer.
        const decisions = this.justes + this.fautes;
        const precision = decisions ? Math.round((100 * this.justes) / decisions) : 0;
        q('repAcc').textContent = decisions ? `${precision} %` : '—';
        q('repStars').textContent = !this.justes ? '—' : (precision >= 85 ? '⭐⭐⭐' : (precision >= 60 ? '⭐⭐' : '⭐'));
        const moi = this.monEscadron;
        q('repKicker').textContent = moi === 0 || moi === 1 ? `Tu volais avec ${ESCADRONS[moi]}` : 'Mission de la classe';
        const box = q('mistakesList');
        const resultat = document.createElement('div');
        resultat.className = 'sm-resultat';
        resultat.id = 'smResultat';
        resultat.setAttribute('aria-live', 'polite');
        box.parentNode.insertBefore(resultat, box);
        this.peindreLeResultat();
        const btns = this.racine.querySelector('#reportModal .modal-btns');
        if (btns && this.classe.fermer) {
            const fermer = document.createElement('button');
            fermer.type = 'button';
            fermer.className = 'cta-gold sm-fermer';
            fermer.textContent = 'Fermer';
            fermer.addEventListener('click', () => this.classe.fermer());
            btns.appendChild(fermer);
        }
    }

    /** Le résultat des escadrons, au bilan — repeint à chaque nouvelle du serveur. */
    peindreLeResultat() {
        const el = this.racine && this.racine.getElementById('smResultat');
        if (!el) return;
        const s = this.scores || [0, 0];
        const moi = this.monEscadron;
        const gagnant = s[0] === s[1] ? -1 : (s[0] > s[1] ? 0 : 1);
        const phrase = gagnant < 0 ? `Égalité : ${s[0]} partout !`
            : `${ESCADRONS[gagnant]} l'emportent, ${s[gagnant]} à ${s[1 - gagnant]}${moi === gagnant ? ' — bravo à ton escadron !' : '.'}`;
        el.innerHTML = `${echapper(phrase)}<br>Tu as trouvé <b>${this.justes}</b> calcul${this.justes > 1 ? 's' : ''} juste${this.justes > 1 ? 's' : ''}.`;
    }

    pause() {
        if (this.app) this.app.arreter();
        if (this.minuteurDepart) { clearTimeout(this.minuteurDepart); this.minuteurDepart = null; }
        if (this.minuteurFin) { clearTimeout(this.minuteurFin); this.minuteurFin = null; }
        super.pause();
    }
}

export function engineStarMulti(container, isDemo, params) {
    const game = new StarMulti(container, isDemo, params);
    game.start();
    return game;
}
