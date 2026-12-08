import { regTimeout, regInterval } from '../core/timers.js';
import { BaseGame } from '../core/BaseGame.js';
import { createDemoGate, dureeDemo } from '../core/demoPointer.js';
import { generateMultFact } from '../core/generators.js';
import { getWeakTables } from '../core/stats.js';
import { meilleuresColonnes, mesurerCarte } from './memoryLayout.js';

// LE MOTIF DU DOS DES CARTES : un « × » et un « + » au trait blanc, en
// tuile. En image de données — la politique de sécurité du site permet
// `data:` pour les images.
const MOTIF_DOS = 'data:image/svg+xml,' + encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='34' height='34'>"
    + "<g fill='none' stroke='white' stroke-opacity='.2' stroke-width='2' stroke-linecap='round'>"
    + "<path d='M6 6l6 6M12 6l-6 6'/><path d='M22 23h8M26 19v8'/></g></svg>");

class MathMemory extends BaseGame {
    render() {
        this.container.innerHTML = `
            <style>
                .memory-arena {
                    width: 100%;
                    height: 100%;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: safe center;
                    background: var(--bg-app);
                    /* Marge du bas renforcée : le plateau remplit la hauteur,
                       et sans elle la dernière rangée passait sous la barre
                       basse de Safari (ou sous la palette de débogage). */
                    padding: clamp(6px, 2vmin, 20px);
                    padding-bottom: calc(clamp(6px, 2vmin, 20px) + env(safe-area-inset-bottom, 0px) + 14px);
                    box-sizing: border-box;
                    overflow: hidden;
                }
                /* Rangées souples plutôt que grille rigide : une dernière
                   rangée incomplète se retrouve CENTRÉE, ce qui la fait
                   paraître voulue au lieu d'oubliée à gauche. Largeur du
                   plateau, taille des cartes et du texte sont posées par
                   disposer() d'après le cadre réellement mesuré. */
                .memory-grid {
                    display: flex;
                    flex-wrap: wrap;
                    gap: var(--mem-gap, 10px);
                    justify-content: center;
                    align-content: center;
                    max-width: var(--mem-largeur-plateau, 100%);
                }
                /* ── LES CARTES, DESSINÉES COMME DE VRAIES CARTES ──────────
                   Rémy a choisi de redessiner le Memory en premier
                   (remarque 135). AVANT (photo au poste et à 390 px) : des
                   pavés bleus hachurés, le texte caché en le peignant
                   transparent, une carte qui changeait de couleur sans se
                   retourner. APRÈS : un dos de carte (cadre, motif de
                   signes, médaillon), une face en carton blanc avec ses
                   index de coin — « × » sur une opération, « = » sur un
                   résultat —, et un vrai retournement. Les règles ne
                   changent pas d'une ligne : mêmes classes (hidden,
                   matched, error), mêmes délais. */
                .memory-card {
                    flex: 0 0 auto;
                    width: var(--mem-w, 80px);
                    height: var(--mem-h, 64px);
                    box-sizing: border-box;
                    font-size: var(--mem-font, 1.5rem);
                    font-weight: 800;
                    white-space: nowrap;   /* « 8 × 6 » ne se coupe jamais en deux */
                    cursor: pointer;
                    user-select: none;
                    -webkit-user-select: none;
                    perspective: 800px;
                    border-radius: 12px;
                    position: relative;
                }
                .memory-tourne {
                    position: absolute;
                    inset: 0;
                    transform-style: preserve-3d;
                    transition: transform .42s cubic-bezier(.2, .75, .3, 1), opacity .35s;
                }
                .memory-card.hidden .memory-tourne { transform: rotateY(180deg); }
                .memory-dos, .memory-face {
                    position: absolute;
                    inset: 0;
                    border-radius: 12px;
                    backface-visibility: hidden;
                    -webkit-backface-visibility: hidden;
                    box-sizing: border-box;
                    box-shadow: 0 2px 0 rgba(15, 23, 42, .18), 0 6px 14px rgba(15, 23, 42, .16);
                }
                /* LE DOS : le même pour toutes les cartes, et vide de texte —
                   rien ne s'y lit, pas même en sélectionnant. */
                .memory-dos {
                    transform: rotateY(180deg);
                    background:
                        url("${MOTIF_DOS}") center / 34px 34px,
                        linear-gradient(150deg, #4f46e5 0%, #3730a3 100%);
                    border: 2px solid #312e81;
                }
                .memory-dos::before {
                    content: '';
                    position: absolute;
                    inset: 7%;
                    border: 2px solid rgba(255, 255, 255, .78);
                    border-radius: 8px;
                }
                .memory-dos::after {
                    content: '×';
                    position: absolute;
                    left: 50%;
                    top: 50%;
                    width: 1.55em;
                    height: 1.55em;
                    transform: translate(-50%, -50%);
                    display: grid;
                    place-items: center;
                    border-radius: 50%;
                    background: #fbbf24;
                    color: #312e81;
                    font-size: min(1em, 26px);
                    line-height: 1;
                    box-shadow: 0 0 0 3px #312e81, 0 0 0 5px rgba(255, 255, 255, .78);
                }
                /* LA FACE : carton blanc, le calcul au centre, un index dans
                   deux coins opposés, comme une carte à jouer. */
                .memory-face {
                    background: #fffdf8;
                    border: 2px solid #d6d3d1;
                    color: #1e1b4b;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: background .25s, border-color .25s, color .25s;
                }
                .memory-face::before, .memory-face::after {
                    content: attr(data-coin);
                    position: absolute;
                    font-size: max(11px, .55em);
                    line-height: 1;
                    font-weight: 900;
                    color: #6366f1;
                }
                .memory-face[data-coin="="]::before, .memory-face[data-coin="="]::after { color: #d97706; }
                .memory-face::before { top: 7%; left: 8%; }
                .memory-face::after { bottom: 7%; right: 8%; transform: rotate(180deg); }
                @media (hover: hover) {
                    .memory-card.hidden:hover .memory-tourne { transform: rotateY(180deg) translateY(-3px); }
                }
                /* UNE PAIRE TROUVÉE : la face verdit, puis la carte s'efface
                   et laisse sa place en pointillés — on voit le plateau se
                   vider. */
                .memory-card.matched { pointer-events: none; }
                .memory-card.matched .memory-tourne { opacity: 0; transform: scale(.4); }
                .memory-card.matched::before {
                    content: '';
                    position: absolute;
                    inset: 4px;
                    border: 2px dashed var(--border);
                    border-radius: 10px;
                }
                .memory-card.error { animation: shake 0.4s; }
                .memory-card.error .memory-face { background: #fee2e2; border-color: var(--danger); color: #991b1b; }
                @media (prefers-reduced-motion: reduce) {
                    .memory-tourne, .memory-face { transition: none; }
                    .memory-card.error { animation: none; }
                }
                .memory-particle {
                    position: fixed;
                    width: 10px; height: 10px;
                    border-radius: 50%;
                    pointer-events: none;
                    z-index: 10005;
                    animation: memoryBurst .7s ease-out forwards;
                }
                @keyframes memoryBurst {
                    0%   { opacity: 1; transform: translate(0, 0) scale(1); }
                    100% { opacity: 0; transform: translate(var(--px), var(--py)) scale(.3); }
                }
                @keyframes shake {
                    0%, 100% { transform: translateX(0); }
                    25% { transform: translateX(-5px); }
                    75% { transform: translateX(5px); }
                }
            </style>
            <div class="memory-arena" id="memory-arena">
                <div class="memory-grid" id="memory-grid"></div>
            </div>
        `;
        this.gridEl = this.container.querySelector('#memory-grid');
        this.arenaEl = this.container.querySelector('#memory-arena');

        // Rotation de l'appareil, ouverture du clavier, redimensionnement du
        // cadre d'aperçu : la disposition se recalcule à chaque fois.
        this.observer = new ResizeObserver(() => this.disposer());
        this.observer.observe(this.arenaEl);
    }

    /** Pose largeur du plateau, taille des cartes et du texte d'après le cadre réel. */
    disposer() {
        if (!this.gridEl || !this.arenaEl || !this.cards || !this.cards.length) return;
        const n = this.cards.length;
        const style = getComputedStyle(this.arenaEl);
        const largeur = this.arenaEl.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
        const hauteur = this.arenaEl.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
        if (largeur <= 0 || hauteur <= 0) return;

        // Sur un cadre étroit (téléphone en portrait), un écart généreux mange
        // la place utile : il se resserre avec la largeur.
        const gap = Math.max(5, Math.min(14, largeur / 40));

        const cols = meilleuresColonnes(n, largeur, hauteur, gap);
        const { largeurCarte, hauteurCarte } = mesurerCarte(n, cols, largeur, hauteur, gap);

        // LES TROIS MESURES SONT ARRONDIES ENSEMBLE, ET LE PLATEAU SE CALCULE
        // SUR LES VALEURS ARRONDIES.
        //
        // Rémy : « avec le robot sur ordi on ne voit pas toutes les cartes ».
        // MESURÉ, sur une fenêtre de 1440 × 780 : cartes de 216,5 px, six par
        // rangée, plateau annoncé à 1368,8 — et six cartes en occupent 1369,0.
        // DEUX DIXIÈMES DE PIXEL de trop : la sixième passait à la ligne, le
        // plateau se rangeait en 5 + 5 + 2 au lieu de 6 + 6, sa hauteur montait
        // à 887 px dans une arène qui en fait 632, et l'arène — qui masque ce
        // qui déborde — coupait le tiers des cartes. Invisible à l'œil sur le
        // code, imparable à l'écran.
        //
        // Le plateau se calcule donc sur les nombres RÉELLEMENT écrits dans le
        // style, plus un demi-pixel de battement : ce qui est arrondi d'un côté
        // doit l'être de l'autre, sans quoi les deux ne parlent pas de la même
        // largeur.
        // EN PIXELS ENTIERS, et c'est ce qui referme le trou pour de bon. Un
        // dixième de pixel écrit dans une variable CSS se rend en sous-pixels,
        // et la comparaison « six cartes tiennent-elles ? » se joue alors sur
        // des arrondis que personne ne contrôle. Des entiers, et la somme est
        // la somme.
        const w = Math.floor(largeurCarte);
        const h = Math.floor(hauteurCarte);
        const e = Math.round(gap);
        this.gridEl.style.setProperty('--mem-gap', `${e}px`);
        this.gridEl.style.setProperty('--mem-w', `${w}px`);
        this.gridEl.style.setProperty('--mem-h', `${h}px`);
        // Le plateau est bridé à la largeur d'une rangée pleine : c'est ce qui
        // fait passer les cartes à la ligne au bon endroit, la dernière rangée
        // se centrant alors d'elle-même.
        this.gridEl.style.setProperty('--mem-largeur-plateau',
            `${w * cols + e * (cols - 1) + 2}px`);
        // Le texte suit la carte : « 10 × 10 » fait sept caractères, on vise
        // donc un peu moins du quart de la largeur, borné pour rester lisible.
        const police = Math.max(11, Math.min(30, Math.min(largeurCarte * 0.23, hauteurCarte * 0.42)));
        this.gridEl.style.setProperty('--mem-font', `${police.toFixed(1)}px`);
    }

    startGameLoop() {
        this.pairsFound = 0;
        // `pairs` D'ABORD : c'est le réglage que le catalogue expose (« Nombre
        // de paires »), et le seul qui parvienne jusqu'ici — `nbQuestions` est
        // retenu en amont par le moteur de parcours, qui en fait son nombre
        // d'items. Le plateau restait donc à six paires quoi qu'on choisisse.
        this.targetPairs = Math.min(this.params.pairs || this.params.nbQuestions || 6, 12); // Max 12 pairs (24 cards) for space

        this.cards = [];
        this.firstPick = null;
        this.lockBoard = false;

        const weakTables = getWeakTables();
        // Un résultat ne paraît qu'une fois sur le plateau. Les cartes
        // s'associent par identifiant de paire, pas par valeur : avec « 4 × 3 »
        // et « 6 × 2 » tirés ensemble, deux cartes « 12 » traînaient, et poser
        // la bonne réponse sur la mauvaise des deux comptait comme une faute —
        // une erreur invisible, impossible à éviter, et enregistrée au journal.
        // Écarter les produits déjà pris rend du même coup les questions
        // distinctes : deux fois la même question donnerait le même produit.
        const pairsData = [];
        // Jamais deux paires avec le MÊME résultat sur un plateau : « 3 × 4 »
        // retourné avec le 12 de « 2 × 6 » serait mathématiquement juste mais
        // compté faux — une erreur que l'élève ne peut pas comprendre.
        const answersUsed = new Set();
        for(let i = 0; i < this.targetPairs; i++) {
            let fact = null;
            for (let tries = 0; tries < 60; tries++) {
                const candidate = generateMultFact(this.params.tables, weakTables);
                if (!answersUsed.has(candidate.ans)) { fact = candidate; break; }
            }
            // Plus de résultat inédit disponible (tables trop restreintes) :
            // on arrête le plateau ici plutôt que d'introduire un doublon.
            if (!fact) break;
            answersUsed.add(fact.ans);
            const { t, m, ans, concept } = fact;
            const uid = i;

            pairsData.push({ type: 'question', text: `${t} × ${m}`, uid, t, m, ans, concept });
            pairsData.push({ type: 'answer', text: `${ans}`, uid, t, m, ans, concept });
        }
        // Une seule table ne propose que dix produits distincts : le plateau se
        // contente alors de ce que le tirage a pu rendre unique, plutôt que de
        // tourner en rond ou de réintroduire un doublon.
        this.targetPairs = pairsData.length / 2;

        // PAS DE `gridTemplateColumns` ICI. Le nombre de colonnes se décide
        // dans `disposer()`, à partir de la taille réelle du cadre — un plateau
        // figé à six colonnes coupait les cartes sur un écran étroit. Poser la
        // valeur ici la ferait gagner une fois sur deux, selon l'ordre des
        // appels.

        // Shuffle
        pairsData.sort(() => Math.random() - 0.5);
        
        this.gridEl.innerHTML = '';
        pairsData.forEach((data, index) => {
            const el = document.createElement('div');
            el.className = 'memory-card hidden';
            el.dataset.index = index;
            // DEUX FACES DANS UN SUPPORT QUI TOURNE. Le calcul n'est écrit
            // QUE sur la face ; le dos est vide. Avant, le texte était sur la
            // carte et peint transparent. Les index de coin (« × », « = »)
            // sont peints par la feuille de style (attr), si bien que le
            // texte de la carte reste « 7 × 8 » — ce que lisent les sondes.
            const tourne = document.createElement('div');
            tourne.className = 'memory-tourne';
            const dos = document.createElement('div');
            dos.className = 'memory-dos';
            const face = document.createElement('div');
            face.className = 'memory-face';
            face.dataset.coin = data.type === 'question' ? '×' : '=';
            face.textContent = data.text;
            tourne.append(dos, face);
            el.appendChild(tourne);

            el.onclick = () => this.handleCardClick(el, data);

            this.gridEl.appendChild(el);
            this.cards.push({ el, data, isMatched: false });
        });

        this.disposer();
    }

    destroy() {

        if (this.demoGate) { this.demoGate.destroy(); this.demoGate = null; }
        if (this.observer) { this.observer.disconnect(); this.observer = null; }
        super.destroy();
    }

    runDemoSequence() {
        this.demoGate = createDemoGate(this.container);
        this.startGameLoop();

        let step = 0;
        const tour = () => {
            if (!this.isRunning || this.lockBoard || this.demoGate.paused) return;

            const hiddenCards = this.cards.filter(c => !c.isMatched && c.el.classList.contains('hidden'));
            if (hiddenCards.length < 2) return;

            // Une paire trouvée de temps en temps : une démonstration qui
            // n'associe jamais rien ne montre pas à quoi sert le jeu.
            let c1 = hiddenCards[0];
            let c2 = hiddenCards[1];
            if (step % 3 === 0) {
                c2 = hiddenCards.find(c => c !== c1 && c.data.uid === c1.data.uid) || hiddenCards[1];
            }

            c1.el.click();
            regTimeout(() => { if (this.isRunning) c2.el.click(); }, dureeDemo(950));
            step++;
        };

        // Un premier retournement tout de suite : le plateau démarre
        // entièrement face cachée, et attendre le premier tour d'intervalle
        // laissait trois secondes de cartes muettes — assez pour que la
        // vignette du catalogue ne montre jamais que des dos de cartes.
        regTimeout(tour, dureeDemo(350));
        regInterval(tour, dureeDemo(3600));
    }

    /**
     * Éclat de particules à l'endroit où la paire disparaît. En `position:
     * fixed` sur <body> : les cartes s'effacent, les particules leur survivent
     * le temps de l'animation, puis se retirent elles-mêmes.
     */
    spawnParticles(cardEl) {
        const rect = cardEl.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const colors = ['#f43f5e', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6'];
        for (let i = 0; i < 14; i++) {
            const p = document.createElement('div');
            p.className = 'memory-particle';
            const angle = (Math.PI * 2 * i) / 14 + Math.random() * 0.5;
            const dist = 40 + Math.random() * 55;
            p.style.left = `${cx}px`;
            p.style.top = `${cy}px`;
            p.style.background = colors[i % colors.length];
            p.style.setProperty('--px', `${Math.cos(angle) * dist}px`);
            p.style.setProperty('--py', `${Math.sin(angle) * dist}px`);
            document.body.appendChild(p);
            regTimeout(() => p.remove(), 750);
        }
    }

    handleCardClick(el, data) {
        if (this.lockBoard) return;
        if (el === this.firstPick?.el) return;
        if (el.classList.contains('matched')) return;
        
        // Reveal
        el.classList.remove('hidden');
        
        if (!this.firstPick) {
            this.firstPick = { el, data };
            return;
        }
        
        // Second pick
        const secondPick = { el, data };
        this.lockBoard = true;
        
        if (this.firstPick.data.uid === secondPick.data.uid) {
            // Match!
            this.onCorrectAnswer(null, this.firstPick.data.concept); // Register generic correct answer
            
            regTimeout(() => {
                if(!this.isRunning) return;
                this.spawnParticles(this.firstPick.el);
                this.spawnParticles(secondPick.el);
                this.firstPick.el.classList.add('matched');
                secondPick.el.classList.add('matched');
                this.firstPick = null;
                this.lockBoard = false;
                
                this.pairsFound++;
                if (this.pairsFound >= this.targetPairs) {
                    // Win board
                    regTimeout(() => this.startGameLoop(), 1000); // Reload a new board if sequence allows it
                }
            }, 1000);
            
        } else {
            // DEUX CARTES QUI NE VONT PAS ENSEMBLE : ON ATTEND, ET ON RETOURNE.
            //
            // Rémy : « dans le jeu paire, si c'est faux tu attends et retournes
            // les cartes, car ce que tu notes n'est pas aidant ».
            //
            // CE QUI S'AFFICHAIT : une fenêtre « CE N'EST PAS ÇA — Faux ! 40 =
            // 40 » avec un bouton « J'ai compris » à cliquer. Trois défauts
            // d'un coup. Elle DISAIT une absurdité, parce que le message
            // générique écrit « questionText = expected » et qu'ici les deux
            // venaient de la MÊME carte : celle du résultat, dont le texte et
            // la réponse sont le même nombre. Elle ARRÊTAIT le jeu, alors que
            // le geste du memory est de retourner et de continuer. Et elle
            // n'apprenait rien : se tromper de case n'est pas croire que
            // 4 × 8 font 40.
            //
            // `silencieux` est le chemin que le socle prévoit pour cela (voir
            // BaseGame.onWrongAnswer) : la tentative est enregistrée — le
            // score et le journal restent justes —, mais rien ne s'ouvre. Les
            // cartes rougissent, on attend, elles se retournent. C'est le jeu.
            this.firstPick.el.classList.add('error');
            secondPick.el.classList.add('error');

            // ET CE QU'ON NOTE DIT VRAI. Une paire, c'est une opération et son
            // résultat ; l'ordre des deux clics ne dit rien. On range donc les
            // deux cartes avant d'écrire, pour que le carnet d'erreurs porte
            // « 4 × 8 → l'élève a pris 40 » et jamais « 40 = 40 ».
            //
            // ET DEUX RÉSULTATS ENSEMBLE NE SE DIAGNOSTIQUENT PAS. Le plateau
            // porte les deux sortes de cartes : retourner « 40 » puis « 32 »
            // est une erreur de mémoire parfaitement possible, et il n'y a
            // alors AUCUNE opération à mettre en face. Ma première version
            // prenait la seconde carte par défaut et réécrivait la même
            // absurdité — « 32 = 32 » à la place de « 40 = 40 ». On n'écrit un
            // couple question/réponse que s'il en existe un.
            const cartes = [this.firstPick.data, secondPick.data];
            const carteQuestion = cartes.find(c => c.type === 'question') || null;
            const carteChoisie = carteQuestion
                ? cartes.find(c => c !== carteQuestion) : null;
            // ET CE N'EST PAS UNE ERREUR DE CALCUL. Les cartes sont retournées
            // à l'aveugle : une paire fausse dit qu'on a oublié où était la
            // carte, pas qu'on croit 6 × 5 = 27. Inscrite au carnet, elle
            // faisait baisser la maîtrise de la table et paraissait « à
            // retravailler » sous un écran de fin qui disait « Sans faute ! »
            // (balayage de décembre, ligne B9). Rémy : « OK » pour qu'elle
            // reste au journal — le direct la compte parmi les essais — sans
            // entrer ni au carnet, ni à la maîtrise, ni à la note : c'est le
            // drapeau `memoire`, que lisent les projections.
            this.onWrongAnswer(null, {
                silencieux: true,
                memoire: true,
                concept: cartes[0].concept,
                ...(carteQuestion ? {
                    input: carteChoisie.text,
                    expected: carteQuestion.ans,
                    questionText: carteQuestion.text,
                    t: carteQuestion.t, m: carteQuestion.m, ans: carteQuestion.ans
                } : {})
            });
            
            regTimeout(() => {
                if(!this.isRunning) return;
                this.firstPick.el.classList.remove('error');
                secondPick.el.classList.remove('error');
                this.firstPick.el.classList.add('hidden');
                secondPick.el.classList.add('hidden');
                this.firstPick = null;
                this.lockBoard = false;
            }, 1500);
        }
    }
}

export function engineMathMemory(container, isDemo, params) {
    const game = new MathMemory(container, isDemo, params, 'math-memory');
    game.start();
    return game;
}
