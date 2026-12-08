// Le Coffre-Fort : plus / moins, et la DICHOTOMIE comme stratégie.
//
// Porté depuis l'ancien projet « Maths » (imports/maths-legacy/games/vault).
// Un code secret entre 1 et N ; chaque proposition répond « c'est plus » ou
// « c'est moins ». Ce qu'on enseigne n'est pas la chance : c'est la recherche
// dichotomique — proposer le milieu de la zone possible élimine la moitié des
// candidats à chaque essai. Le robot de démonstration la déroule en
// l'expliquant coup par coup, bulle à l'appui, avec pause et pas-à-pas.
//
// Chaque coffre est une « question » : ouvert = tentative juste (points selon
// les essais restants), alarme = tentative fausse, avec la stratégie en
// explication. Les indices de parité/multiples de l'original sont conservés.

import { BaseGame } from '../core/BaseGame.js';
import { regTimeout } from '../core/timers.js';
import { createDemoCursor, createDemoGate, DEMO_SPEED } from '../core/demoPointer.js';
import { meneurDemo } from '../core/meneurDemo.js';

const SKILL = 'num.logique.dichotomie';

class Vault extends BaseGame {
    render() {
        this.maxNumber = parseInt(this.params.maxNumber) || 100;
        this.attempts = parseInt(this.params.attempts) || 10;

        this.container.innerHTML = `
            <style>
                /* LE COFFRE TIENT DANS LA PLACE QU'ON LUI DONNE.
                   Il se contentait de DÉFILER quand la hauteur manquait
                   (une hauteur bornée et un défilement) : sur un écran couché,
                   le pavé numérique descendait 180 px sous le bord et « OK »
                   n'était plus atteignable — c'est ce qu'on voit comme « le
                   coffre-fort est tronqué ». Chaque morceau se dimensionne
                   maintenant sur la HAUTEUR disponible (cqh, la zone de jeu),
                   si bien qu'il n'y a plus rien à faire défiler. */
                .vault-wrapper {
                    /* ET IL PREND LA PLACE QU'ON LUI DONNE. Rémy, sur tablette :
                       « le coffre-fort est hyper écrasé ». Le plafond était à
                       400 px de large — la taille d'un téléphone — et tous les
                       morceaux avaient le leur : des touches de 56 px au plus,
                       un écran de 84 px au plus. Sur un iPad, un boîtier de
                       400×540 flottait au milieu de 820×1110.
                       Le boîtier se borne maintenant par la HAUTEUR autant que
                       par la largeur, et tout ce qu'il contient est exprimé en
                       em d'une taille de police qui suit le boîtier : un seul
                       nombre à régler, et l'ensemble grandit d'un bloc sans
                       jamais se déformer. */
                    width: min(660px, 94cqw, 62cqh); max-width: 100%; margin: 0 auto;
                    font-size: clamp(11px, min(3.1cqw, 1.85cqh), 20px);
                    /* UNE PORTE DE COFFRE (remarque 135, jeu 3/30). AVANT : un
                       boîtier gris uni, plat. APRÈS : de l'acier brossé, quatre
                       rivets aux coins, deux gonds à gauche, deux voyants. Les
                       rivets sont des dégradés ronds du fond : rien à placer. */
                    --vault-rivet: radial-gradient(circle, #dfe6ee 0 .26em, #7b8796 .27em .36em, #1c222b .37em .42em, transparent .43em);
                    background:
                        var(--vault-rivet) .45em .45em / 1.1em 1.1em no-repeat,
                        var(--vault-rivet) calc(100% - .45em) .45em / 1.1em 1.1em no-repeat,
                        var(--vault-rivet) .45em calc(100% - .45em) / 1.1em 1.1em no-repeat,
                        var(--vault-rivet) calc(100% - .45em) calc(100% - .45em) / 1.1em 1.1em no-repeat,
                        repeating-linear-gradient(90deg, rgba(255,255,255,.035) 0 2px, transparent 2px 5px),
                        linear-gradient(160deg, #56637a 0%, #343e4e 55%, #262d38 100%);
                    padding: 1.5em 1.5em 1.4em;
                    border-radius: 22px;
                    box-shadow: inset 0 2px 0 rgba(255,255,255,.2), inset 0 -3px 0 rgba(0,0,0,.35),
                        0 0 0 3px #3b4554, 0 16px 36px rgba(0,0,0,.45);
                    font-family: 'Courier New', monospace;
                    border: 5px solid #1c222b; box-sizing: border-box;
                    position: relative;
                    user-select: none; -webkit-user-select: none;
                    /* Jamais plus haut que la zone de jeu : le coffre se
                       resserre, il ne déborde pas. */
                    max-height: 100%;
                }
                /* Les deux gonds de la porte, côté gauche. */
                .vault-wrapper::before, .vault-wrapper::after {
                    content: ''; position: absolute; left: -.75em; width: .7em; height: 13%;
                    background: linear-gradient(90deg, #1c222b, #6b7788 45%, #1c222b);
                    border-radius: 4px; box-shadow: 0 2px 4px rgba(0,0,0,.4);
                }
                .vault-wrapper::before { top: 16%; }
                .vault-wrapper::after { bottom: 16%; }
                .vault-header { display: flex; justify-content: space-between; align-items: center; gap: .6em;
                    color: #c3ccd8; margin-bottom: .7em; font-weight: bold; font-size: .82em; }
                /* DEUX VOYANTS : le rouge veille, le vert s'allume quand le
                   coffre s'ouvre ; à l'alarme, le rouge clignote. */
                .vault-voyants { display: flex; gap: .45em; }
                .vault-led { width: .85em; height: .85em; border-radius: 50%; background: #3a1414;
                    box-shadow: inset 0 1px 2px rgba(0,0,0,.6); }
                .vault-led--rouge { background: #ef4444; box-shadow: 0 0 .5em #ef4444, inset 0 -2px 2px rgba(0,0,0,.25); }
                .vault-led--vert { background: #143a22; }
                .vault-wrapper:has(.vault-screen.success) .vault-led--vert { background: #22c55e; box-shadow: 0 0 .6em #22c55e; }
                .vault-wrapper:has(.vault-screen.success) .vault-led--rouge { background: #3a1414; box-shadow: inset 0 1px 2px rgba(0,0,0,.6); }
                .vault-wrapper:has(.vault-screen.error) .vault-led--rouge { animation: vault-alarme .5s steps(2) infinite; }
                @keyframes vault-alarme { 50% { background: #3a1414; box-shadow: none; } }
                @media (prefers-reduced-motion: reduce) { .vault-wrapper:has(.vault-screen.error) .vault-led--rouge { animation: none; } }
                .vault-screen {
                    background: radial-gradient(ellipse at 50% 40%, #06210f, #000 75%);
                    border: 4px solid #11161d; border-radius: 10px; padding: 10px;
                    box-shadow: inset 0 0 1.2em rgba(0,0,0,.9), 0 1px 0 rgba(255,255,255,.15);
                    margin-bottom: .55em; text-align: center; color: #2ecc71; text-shadow: 0 0 10px #2ecc71;
                    transition: all 0.3s; min-height: 4.2em;
                    display: flex; flex-direction: column; justify-content: center;
                }
                .vault-screen.success { background: #2ecc71; color: #fff; text-shadow: none; border-color: #fff; }
                .vault-screen.error { background: #c0392b; color: #fff; text-shadow: none; border-color: #e74c3c; }
                .vault-main { font-size: 2.1em; font-weight: bold; letter-spacing: .12em;
                    /* 1 tout rond rognait le bas des chiffres : la ligne
                       mesurait 42 px pour un contenu de 47. */
                    line-height: 1.15; }
                .vault-sub { font-size: .85em; margin-top: .3em; min-height: 1.2em; }
                .vault-log {
                    background: rgba(10,14,20,.55); height: 5em; overflow-y: auto; margin-bottom: .7em;
                    border-radius: 6px; padding: 5px; border: 1px solid #11161d;
                    box-shadow: inset 0 2px 6px rgba(0,0,0,.5);
                }
                .vault-log-item { display: flex; justify-content: space-between; padding: .2em .5em; border-bottom: 1px solid rgba(255,255,255,0.08); color: #fff; font-size: .9em; }
                .vault-log-item.haut small { color: #5dade2; }
                .vault-log-item.bas small { color: #e67e22; }
                .vault-pad { display: grid; grid-template-columns: repeat(3, 1fr); gap: .45em; }
                .vault-pad button {
                    /* DES TOUCHES D'ACIER, le chiffre gravé. */
                    padding: 2px; font-size: 1.3em;
                    background: linear-gradient(180deg, #f3f6f9 0%, #cfd7e1 100%);
                    border: 1px solid #8995a5; border-bottom: 4px solid #6b7788; border-radius: 9px; cursor: pointer;
                    color: #1f2937; font-weight: bold; transition: all 0.1s;
                    text-shadow: 0 1px 0 rgba(255,255,255,.8);
                    box-shadow: 0 2px 3px rgba(0,0,0,.35);
                    /* LA TOUCHE SE MESURE SUR SA PROPRE LARGEUR. Rémy, au banc
                       iPhone : « le pavé numérique fait très écrasé
                       verticalement ». La hauteur valait 2,5 em d'une taille de
                       police plancher à onze pixels — trente-quatre pixels de
                       haut pour quatre-vingts de large. Une proportion de trois
                       sur deux rend une touche qu'on vise au pouce, et elle
                       suit le boîtier au lieu de suivre le texte. */
                    height: auto; aspect-ratio: 3 / 2; min-height: 2.5em;
                }
                .vault-pad button:active { border-bottom-width: 0; transform: translateY(4px); }
                .vault-pad .v-ok { background: linear-gradient(180deg, #34d399, #16a34a); border-color: #15803d; color: white; text-shadow: 0 1px 0 rgba(0,0,0,.35); }
                .vault-pad .v-del { background: linear-gradient(180deg, #fcd34d, #f59e0b); border-color: #b45309; color: #422006; text-shadow: none; }
            </style>
            <div class="vault-wrapper">
                <div class="vault-header">
                    <div class="vault-voyants" aria-hidden="true"><span class="vault-led vault-led--rouge"></span><span class="vault-led vault-led--vert"></span></div>
                    <div>Essais : <span data-lives>${this.attempts}</span></div>
                    <div>Code entre 1 et ${this.maxNumber}</div>
                </div>
                <div class="vault-screen" data-screen>
                    <div class="vault-main" data-main>_</div>
                    <div class="vault-sub" data-sub>PRÊT</div>
                </div>
                <div class="vault-log" data-log></div>
                <div class="vault-pad" data-pad>
                    ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button type="button" data-k="${n}">${n}</button>`).join('')}
                    <button type="button" class="v-del" data-k="←">⌫</button>
                    <button type="button" data-k="0">0</button>
                    <button type="button" class="v-ok" data-k="OK">OK</button>
                </div>
            </div>`;

        this.ui = {
            lives: this.container.querySelector('[data-lives]'),
            screen: this.container.querySelector('[data-screen]'),
            main: this.container.querySelector('[data-main]'),
            sub: this.container.querySelector('[data-sub]'),
            log: this.container.querySelector('[data-log]')
        };

        this.container.querySelector('[data-pad]').addEventListener('click', (e) => {
            const btn = e.target.closest('[data-k]');
            if (btn) this.touche(btn.dataset.k);
        });

        this.newRound();
    }

    startGameLoop() { /* jeu à événements : rien à animer en continu */ }

    newRound() {
        this.secret = Math.floor(Math.random() * this.maxNumber) + 1;
        this.saisie = '';
        this.restants = this.attempts;
        // Bornes CONNUES d'après les réponses : c'est la zone que la
        // dichotomie resserre, et ce que le robot montre.
        this.borneMin = 1;
        this.borneMax = this.maxNumber;
        this.finDeCoffre = false;
        this.ui.lives.textContent = this.restants;
        this.ui.log.innerHTML = '';
        this.ui.screen.classList.remove('success', 'error');
        this.ecran('_', 'ENTRER CODE');
    }

    ecran(main, sub) {
        this.ui.main.textContent = main;
        if (sub !== undefined) this.ui.sub.textContent = sub;
    }

    touche(k) {
        if (this.finDeCoffre || (this.isDemo && !this.demoTape)) return;
        if (k === '←') {
            this.saisie = this.saisie.slice(0, -1);
            this.ecran(this.saisie || '_');
        } else if (k === 'OK') {
            if (this.saisie !== '') this.proposer(parseInt(this.saisie, 10));
        } else if (this.saisie.length < 4) {
            this.saisie += k;
            this.ecran(this.saisie);
        }
    }

    proposer(valeur) {
        this.saisie = '';
        this.restants--;
        this.ui.lives.textContent = this.restants;

        if (valeur === this.secret) return this.ouvert();

        const plusGrand = valeur < this.secret;
        if (plusGrand) this.borneMin = Math.max(this.borneMin, valeur + 1);
        else this.borneMax = Math.min(this.borneMax, valeur - 1);

        this.ecran('_', plusGrand ? "C'EST PLUS (+)" : "C'EST MOINS (−)");
        const item = document.createElement('div');
        item.className = `vault-log-item ${plusGrand ? 'haut' : 'bas'}`;
        item.innerHTML = `<span>${valeur}</span><small>${plusGrand ? '⬆️ plus grand' : '⬇️ plus petit'}</small>`;
        this.ui.log.insertBefore(item, this.ui.log.firstChild);

        if (this.restants <= 0) return this.alarme();

        // Indices mathématiques de l'original : tous les 3 essais, la parité
        // ou un multiple — une raison de plus de calculer plutôt que deviner.
        const faits = this.attempts - this.restants;
        if (faits % 3 === 0 && !this.isDemo) {
            let indice = this.secret % 2 === 0 ? 'Indice : le code est PAIR' : 'Indice : le code est IMPAIR';
            if (this.maxNumber > 50 && this.secret % 5 === 0) indice = 'Indice : multiple de 5';
            else if (this.maxNumber > 50 && this.secret % 3 === 0) indice = 'Indice : multiple de 3';
            regTimeout(() => { if (!this.finDeCoffre) this.ecran('_', indice); }, 1500);
        }
    }

    ouvert() {
        this.finDeCoffre = true;
        this.ecran(this.secret, 'CODE CORRECT ! 🔓');
        this.ui.screen.classList.add('success');
        const pts = 10 + this.restants * 2;
        this.onCorrectAnswer(null, SKILL, {
            points: pts,
            questionText: `Code secret (1–${this.maxNumber})`,
            given: this.secret,
            expected: this.secret
        });
        // Un coffre ouvert vite agrandit le suivant : la difficulté suit la
        // réussite, comme dans l'original.
        if (this.restants >= this.attempts - 4 && this.maxNumber < 1000) {
            this.maxNumber = Math.min(1000, this.maxNumber * 2);
        }
        regTimeout(() => { if (this.isRunning) this.newRound(); }, 2200);
    }

    alarme() {
        this.finDeCoffre = true;
        this.ecran(this.secret, 'ALARME ! 🚨');
        this.ui.screen.classList.add('error');
        this.onWrongAnswer(null, {
            questionText: `Code secret (1–${this.maxNumber})`,
            input: '(essais épuisés)',
            expected: this.secret,
            concept: SKILL,
            customMessage: `Le code était ${this.secret}. Stratégie gagnante : propose toujours le MILIEU de la zone possible — chaque réponse « plus » ou « moins » élimine la moitié des nombres.`
        });
        regTimeout(() => { if (this.isRunning) this.newRound(); }, 2600);
    }

    /**
     * Démonstration : le robot déroule la recherche dichotomique en tapant
     * réellement sur le clavier du coffre, et explique chaque proposition —
     * la zone possible, le milieu, ce que la réponse élimine.
     */
    async runDemoSequence() {
        const cursor = createDemoCursor();
        this.demoCursor = cursor;
        const gate = createDemoGate(this.container.querySelector('.vault-wrapper') || this.container);
        const robot = meneurDemo(cursor, gate, () => this.isRunning, null, { garderPointeur: true });
        const fin = () => robot.fin();

        const tape = async (texte) => {
            this.demoTape = true;
            for (const c of String(texte)) {
                const btn = this.container.querySelector(`[data-k="${c}"]`);
                if (!btn || !await cursor.tap(btn, 320)) { this.demoTape = false; return false; }
                this.touche(c);
            }
            const ok = this.container.querySelector('[data-k="OK"]');
            if (!ok || !await cursor.tap(ok, 320)) { this.demoTape = false; return false; }
            // Le tap du curseur est un geste montré, pas un vrai clic : la
            // validation logique s'appelle explicitement.
            this.touche('OK');
            this.demoTape = false;
            return true;
        };

        if (!await robot.pause(800)) return fin();

        while (this.isRunning && this.isDemo) {
            if (this.finDeCoffre) { await cursor.pause(1200); continue; }
            if (!await robot.tour()) return fin();

            const milieu = Math.floor((this.borneMin + this.borneMax) / 2);
            const nb = this.borneMax - this.borneMin + 1;
            cursor.say(
                this.borneMin === 1 && this.borneMax === this.maxNumber
                    ? `Le code est entre 1 et ${this.maxNumber}. Je propose le MILIEU : ${milieu}. Quelle que soit la réponse, j'élimine la moitié des ${nb} possibilités.`
                    : `La zone possible est ${this.borneMin}–${this.borneMax} (${nb} nombre${nb > 1 ? 's' : ''}). Milieu : ${milieu}.`,
                this.ui.screen
            );
            const avantMin = this.borneMin, avantMax = this.borneMax;
            this.demoTape = true;
            if (!await tape(milieu)) return fin();
            if (this.finDeCoffre) {
                cursor.say(`Trouvé en ${this.attempts - this.restants} essai${this.attempts - this.restants > 1 ? 's' : ''} ! La dichotomie trouve toujours le code en moins de ${Math.ceil(Math.log2(this.maxNumber)) + 1} essais.`, this.ui.screen);
                if (!await robot.pause(DEMO_SPEED.between + 1400)) return fin();
                continue;
            }
            const elimines = (avantMax - avantMin + 1) - (this.borneMax - this.borneMin + 1);
            cursor.say(`« ${this.ui.sub.textContent.includes('PLUS (+)') ? "C'est plus" : "C'est moins"} » : j'élimine ${elimines} nombres d'un coup. Reste ${this.borneMin}–${this.borneMax}.`, this.ui.screen);
            if (!await robot.pause(1600)) return fin();
        }
        fin();
    }

    destroy() {
        if (this.demoCursor) { this.demoCursor.destroy(); this.demoCursor = null; }
        super.destroy();
    }
}

export function engineVault(container, isDemo, params) {
    const game = new Vault(container, isDemo, params, 'calc-vault');
    game.start();
    return game;
}
