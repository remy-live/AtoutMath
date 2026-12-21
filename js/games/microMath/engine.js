// MICRO MATH — LE MOTEUR DE COURSE DE RÉMY, PORTÉ.
//
// Le jeu est celui de Rémy (React + TypeScript, 21 décembre) ; le moteur est
// sa traduction en JavaScript, retouchée seulement là où il touchait au reste
// du monde :
//
//  - LES QUESTIONS VIENNENT DU LOGICIEL. Le générateur maison (mathGen) est
//    remplacé par `options.fournirQuestion`, que l'exercice branche sur les
//    générateurs du catalogue (voir questions.js) ;
//  - CHAQUE RÉPONSE ET LA FIN DE COURSE SONT RAPPORTÉES (`surReponse`,
//    `surFin`) : c'est l'exercice qui écrit au carnet et clôt l'étape ;
//  - PLUS D'ENREGISTREMENT MAISON (storage) ni d'achat de voiture : le garage
//    viendra avec les étoiles de l'élève (lot 3), le circuit de quartier avec
//    le réglage du professeur (lot 4) ;
//  - LE CLAVIER N'AGIT QUE SI LE JEU EST À L'ÉCRAN. Les écouteurs sont posés
//    sur la fenêtre, et un exercice caché par un autre reste en mémoire : sans
//    cette garde, la barre d'espace d'un autre exercice relançait la course ;
//  - LE MOTEUR NE TOUCHE PLUS À `document.body` (il y posait `data-state`).
import { getTrackData } from './tracks.js';
import { applyVehicleToCar, computeAiInput, createInitialCars, getGateLaneIndex, resolveCarCollision, stepCarPhysics, } from './physics.js';
import { ParticlePool, SkidPool } from './particles.js';
import { TrackRenderer } from './renderer.js';
import { SoundEngine } from './sound.js';
import { getVehicleDef } from './vehicles.js';
import { appuisVersCible, ecranVersMonde } from './conduite.js';
import { poserLeQuartier, circuitsDisponibles } from './tracks.js';
import { lirePlan } from './quartier.js';
import { DECOR_ORDER } from './decors.js';
import { prochainPortique } from './ville.js';
/**
 * LA VITESSE DES VOITURES, en part de la vitesse d'origine. Rémy : « il
 * faudrait pouvoir régler la vitesse dans les réglages ». Très lente : un peu
 * plus de la moitié — de quoi lire « 7 × 8 » et viser sa voie sans freiner.
 */
export const VITESSES = { 'tres-lente': 0.55, lente: 0.75, normale: 1, rapide: 1.2 };
/** LES COULEURS DES FANTÔMES : huit, dans l'ordre des identifiants. */
const COULEURS_FANTOMES = ['#2563eb', '#16a34a', '#9333ea', '#eab308', '#0891b2', '#db2777', '#ea580c', '#475569'];
/**
 * LES CAMARADES, EN VOITURES À DESSINER. Chacun garde sa couleur d'une image
 * à l'autre : elle vient de son rang parmi les identifiants, que toutes les
 * tablettes trient pareil.
 */
export function voituresFantomes(liste) {
    const tries = [...(liste || [])].filter((f) => f && Number.isFinite(f.x) && Number.isFinite(f.y))
        .sort((a, b) => String(a.id).localeCompare(String(b.id)));
    return tries.map((f, i) => ({
        id: `f-${f.id}`, x: f.x, y: f.y, angle: Number(f.angle) || 0, prenom: f.prenom || '',
        color: COULEURS_FANTOMES[i % COULEURS_FANTOMES.length], stripeColor: '#f8fafc', accentColor: '#1e293b',
        bodyStyle: 'coupe', boostTimer: 0, hitFlash: 0, steerAngle: 0, isPlayer: false, fantome: true
    }));
}
/** Les calculs d'une balade en ville (trois au tour d'essai). */
const CALCULS_BALADE = 12;
const TOURS_PAR_DEFAUT = 3;
const PODIUM_BONUSES = { 1: 150, 2: 80, 3: 40, 4: 15 };
const rien = () => { };
export class GameEngine {
    canvas;
    ctx;
    minimapCanvas = null;
    onSnapshot;
    renderer = new TrackRenderer();
    particles = new ParticlePool(260);
    skids = new SkidPool(280);
    callouts = [];
    sound = new SoundEngine();
    records;
    phase = 'title';
    trackId;
    decor;
    track = getTrackData('bureau');
    cars = [];
    rafId = null;
    lastTs = 0;
    timeSec = 0;
    snapshotTimer = 0;
    countdownTimer = 0;
    lastCountdownInt = 4;
    elapsedMs = 0;
    hitstopTimer = 0;
    trauma = 0;
    camX = 1600;
    camY = 1200;
    camZoom = 0.85;
    activeGateId = 0;
    activeQuestion = null;
    gateTriggeredThisApproach = false;
    score = 0;
    podiumBonus = 0;
    streak = 0;
    bestStreak = 0;
    answeredCount = 0;
    correctCount = 0;
    mistakes = [];
    lastFeedback = null;
    keysHeld = new Set();
    touchInput = { up: false, down: false, left: false, right: false, drift: false };
    viewportW = 1280;
    viewportH = 720;
    resizeObserver = null;
    /**
     * @param {HTMLCanvasElement} canvas
     * @param {(snap:Object)=>void} onSnapshot
     * @param {{fournirQuestion:()=>Object, surReponse?:Function, surFin?:Function,
     *          surSon?:Function, circuit?:string, decor?:string, vehicule?:string,
     *          muet?:boolean, tours?:number}} options
     */
    constructor(canvas, onSnapshot, options = {}) {
        this.canvas = canvas;
        const context = canvas.getContext('2d');
        if (!context) {
            throw new Error('Pas de canevas 2D');
        }
        this.ctx = context;
        this.onSnapshot = onSnapshot;
        this.fournirQuestion = options.fournirQuestion;
        this.surReponse = options.surReponse || rien;
        this.surFin = options.surFin || rien;
        this.surSon = options.surSon || rien;
        this.toursVoulus = Math.max(1, Math.min(5, Number(options.tours) || TOURS_PAR_DEFAUT));
        this.toursEssai = null;
        this.maxLaps = this.toursVoulus;
        this.records = { selectedVehicle: options.vehicule || 'classique' };
        // LA PEINTURE DU GARAGE (null : la couleur de la voiture) et le nombre
        // de calculs d'une balade en ville (réglage du professeur).
        this.couleur = options.couleur || null;
        this.calculsVoulus = Math.max(3, Math.min(60, Number(options.calculsBalade) || CALCULS_BALADE));
        // La vitesse des voitures, réglée par le professeur (« normale » sinon).
        this.vitesseMult = VITESSES[options.vitesse] || 1;
        // LA COURSE DE LA CLASSE (lot 5). Rémy : « on peut jouer façon jeu de
        // plateau comme le kart ? ». Pas de rivaux : les voitures des
        // camarades sont des FANTÔMES (`options.fantomes`), qu'on traverse ;
        // le départ est donné par le serveur (`partirA`), le même pour tous.
        this.classe = Boolean(options.classe);
        this.fantomes = typeof options.fantomes === 'function' ? options.fantomes : () => [];
        this.departClasse = 0;
        // NOTRE QUARTIER : le plan rangé dans l'étape par le professeur. Sans
        // plan (ou un plan abîmé), « quartier » roule dans la ville.
        const quartierPose = poserLeQuartier(lirePlan(options.quartier));
        const voulu = options.circuit === 'quartier' && !quartierPose ? 'ville' : options.circuit;
        this.trackId = circuitsDisponibles().includes(voulu) ? voulu : 'bureau';
        this.decor = DECOR_ORDER.includes(options.decor) ? options.decor : 'ensoleille';
        this.sound.setMuted(!!options.muet);
        this.setupTrackAndCars();
        this.handleResize();
        this.bindEvents();
        this.setPhase('title');
        this.emitSnapshot(true);
        this.lastTs = performance.now();
        this.rafId = requestAnimationFrame(this.loop);
    }
    /** Le jeu est-il à l'écran ? Un exercice caché garde ses écouteurs. */
    estALEcran() {
        return this.canvas.isConnected && this.canvas.getClientRects().length > 0;
    }
    questionSuivante() {
        return this.fournirQuestion ? this.fournirQuestion() : null;
    }
    setMinimapCanvas(el) {
        this.minimapCanvas = el;
    }
    setPhase(phase) {
        this.phase = phase;
        if (phase === 'paused' || phase === 'title' || phase === 'gameover') {
            this.sound.updateEngine(0, false, false);
        }
    }
    setupTrackAndCars() {
        this.track = getTrackData(this.trackId);
        // LES TOURS : un seul au tour d'essai ; sinon ceux que le circuit
        // demande (la grande cour en fait deux) ; sinon trois.
        this.maxLaps = this.toursEssai || this.track.tours || this.toursVoulus;
        this.cars = createInitialCars(this.track, this.maxLaps, this.records.selectedVehicle);
        for (const c of this.cars)
            c.vitesseMult = this.vitesseMult;
        if (this.classe)
            this.cars = this.cars.slice(0, 1);
        if (this.track.libre) {
            // LA BALADE : la voiture seule, au départ de la ville, et un seul
            // portique à la fois (une copie de la piste, que l'on modifie).
            this.track = { ...this.track, gates: [] };
            this.cars = this.cars.slice(0, 1);
            const v = this.track.ville;
            Object.assign(this.cars[0], { x: v.depart.x, y: v.depart.y, angle: v.depart.angle, vx: 0, vy: 0, speed: 0, parcouru: 0, progress: 0 });
            this.calculsBalade = this.toursEssai ? 3 : this.calculsVoulus;
            this.poserLePortique(-1);
        }
        if (this.couleur && this.cars[0])
            this.cars[0].color = this.couleur;
        this.particles.clear();
        this.skids.clear();
        this.callouts = [];
        if (!this.track.libre)
            this.activeGateId = 0;
        this.activeQuestion = this.questionSuivante();
        this.gateTriggeredThisApproach = false;
        this.score = 0;
        this.podiumBonus = 0;
        this.streak = 0;
        this.bestStreak = 0;
        this.answeredCount = 0;
        this.correctCount = 0;
        this.mistakes = [];
        this.lastFeedback = null;
        this.elapsedMs = 0;
        this.trauma = 0;
        this.hitstopTimer = 0;
        const p = this.cars[0];
        this.camX = p.x;
        this.camY = p.y;
        this.renderer.bakeTrack(this.track, this.decor);
    }
    bindEvents() {
        window.addEventListener('keydown', this.handleKeyDown);
        window.addEventListener('keyup', this.handleKeyUp);
        window.addEventListener('blur', this.clearInputs);
        document.addEventListener('visibilitychange', this.clearInputs);
        this.canvas.addEventListener('pointerdown', this.handleCanvasPointerDown);
        this.canvas.addEventListener('pointermove', this.handleCanvasPointerMove);
        this.canvas.addEventListener('pointerup', this.handleCanvasPointerUp);
        this.canvas.addEventListener('pointercancel', this.handleCanvasPointerUp);
        this.resizeObserver = new ResizeObserver(() => this.handleResize());
        if (this.canvas.parentElement) {
            this.resizeObserver.observe(this.canvas.parentElement);
        }
        window.addEventListener('resize', this.handleResize);
    }
    destroy() {
        if (this.rafId !== null)
            cancelAnimationFrame(this.rafId);
        window.removeEventListener('keydown', this.handleKeyDown);
        window.removeEventListener('keyup', this.handleKeyUp);
        window.removeEventListener('blur', this.clearInputs);
        document.removeEventListener('visibilitychange', this.clearInputs);
        this.canvas.removeEventListener('pointerdown', this.handleCanvasPointerDown);
        this.canvas.removeEventListener('pointermove', this.handleCanvasPointerMove);
        this.canvas.removeEventListener('pointerup', this.handleCanvasPointerUp);
        this.canvas.removeEventListener('pointercancel', this.handleCanvasPointerUp);
        window.removeEventListener('resize', this.handleResize);
        this.resizeObserver?.disconnect();
        this.sound.stopEngine();
    }
    handleCanvasPointerDown = (e) => {
        if (this.phase !== 'playing' || !this.activeQuestion)
            return;
        const rect = this.canvas.getBoundingClientRect();
        const lx = e.clientX - rect.left;
        const ly = e.clientY - rect.top;
        const hitIdx = this.renderer.hitTestGateChoice(lx, ly, this.viewportW, this.viewportH, this.track, this.activeGateId, this.camX, this.camY, this.camZoom);
        if (hitIdx !== null) {
            this.submitMathChoice(hitIdx);
            return;
        }
        // AILLEURS SUR LA PISTE, LE CLIC TENU CONDUIT (voir conduite.js) :
        // la voiture suit le pointeur jusqu'à ce qu'on lâche.
        this.sound.unlock();
        this.cible = { id: e.pointerId, lx, ly };
        try { this.canvas.setPointerCapture(e.pointerId); } catch { /* rien */ }
        e.preventDefault();
    };
    handleCanvasPointerMove = (e) => {
        if (!this.cible || e.pointerId !== this.cible.id)
            return;
        const rect = this.canvas.getBoundingClientRect();
        this.cible.lx = e.clientX - rect.left;
        this.cible.ly = e.clientY - rect.top;
    };
    handleCanvasPointerUp = (e) => {
        if (this.cible && e.pointerId === this.cible.id)
            this.cible = null;
    };
    handleResize = () => {
        const parent = this.canvas.parentElement;
        const w = parent ? parent.clientWidth : window.innerWidth;
        const h = parent ? parent.clientHeight : window.innerHeight;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.viewportW = Math.max(320, w);
        this.viewportH = Math.max(320, h);
        this.canvas.width = Math.round(this.viewportW * dpr);
        this.canvas.height = Math.round(this.viewportH * dpr);
        this.canvas.style.width = `${this.viewportW}px`;
        this.canvas.style.height = `${this.viewportH}px`;
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    clearInputs = () => {
        this.cible = null;
        this.keysHeld.clear();
        this.touchInput = { up: false, down: false, left: false, right: false, drift: false };
    };
    handleKeyDown = (e) => {
        const code = e.code;
        const target = e.target;
        const isTyping = target !== null &&
            (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
        if (isTyping || !this.estALEcran()) {
            return;
        }
        if (code === 'ArrowUp' ||
            code === 'ArrowDown' ||
            code === 'ArrowLeft' ||
            code === 'ArrowRight' ||
            code === 'Space') {
            e.preventDefault();
        }
        if (e.repeat)
            return;
        this.sound.unlock();
        if (code === 'KeyM') {
            this.toggleMute();
            return;
        }
        // L'ÉCRAN DE DÉPART EST CELUI DE L'INTERFACE : c'est son bouton
        // « Départ ! », qui a le focus, qui part sur Entrée. Le moteur
        // cherchait une fenêtre dans `document`, et ne voyait pas celle de la
        // racine d'ombre : la course partait SOUS l'écran de départ.
        if (this.phase === 'title' || this.phase === 'gameover') {
            return;
        }
        // EN CLASSE, PAS DE PAUSE : la course est la même pour tous, et
        // l'horloge du serveur ne s'arrête pas.
        if ((code === 'Escape' || code === 'KeyP') && !this.classe) {
            if (this.phase === 'playing') {
                this.pauseRace();
            }
            else if (this.phase === 'paused') {
                this.resumeRace();
            }
            return;
        }
        if (code === 'KeyR' && (this.phase === 'playing' || this.phase === 'paused')) {
            this.startRace();
            return;
        }
        if (this.phase === 'playing') {
            if (code === 'Digit1' || code === 'Numpad1') {
                this.submitMathChoice(0);
                return;
            }
            if (code === 'Digit2' || code === 'Numpad2') {
                this.submitMathChoice(1);
                return;
            }
            if (code === 'Digit3' || code === 'Numpad3') {
                this.submitMathChoice(2);
                return;
            }
        }
        this.keysHeld.add(code);
    };
    handleKeyUp = (e) => {
        this.keysHeld.delete(e.code);
    };
    setTouchInput(partial) {
        this.sound.unlock();
        this.touchInput = { ...this.touchInput, ...partial };
    }
    setTrack(id) {
        if (!circuitsDisponibles().includes(id))
            return;
        this.trackId = id;
        this.setupTrackAndCars();
        this.emitSnapshot(true);
    }
    setDecor(decor) {
        if (!DECOR_ORDER.includes(decor))
            return;
        this.decor = decor;
        this.renderer.bakeTrack(this.track, this.decor);
        this.emitSnapshot(true);
    }
    /** La peinture du garage, posée tout de suite sur la voiture (null : d'origine). */
    peindre(couleur) {
        this.couleur = couleur || null;
        const player = this.cars[0];
        if (player)
            player.color = this.couleur || getVehicleDef(player.vehicleId).color;
        this.emitSnapshot(true);
    }
    selectVehicle(vehicleId) {
        this.sound.unlock();
        this.records.selectedVehicle = vehicleId;
        const player = this.cars[0];
        if (player) {
            applyVehicleToCar(player, vehicleId);
            // La peinture du garage suit l'élève d'une voiture à l'autre.
            if (this.couleur)
                player.color = this.couleur;
        }
        this.emitSnapshot(true);
    }
    toggleMute() {
        const next = !this.sound.isMuted();
        this.sound.setMuted(next);
        this.surSon(next);
        if (!next && this.phase === 'playing') {
            this.sound.startEngine();
        }
        this.emitSnapshot(true);
    }
    /**
     * LE DÉPART DE LA CLASSE, à l'heure du serveur ramenée à celle de cette
     * tablette (ms). Redit à chaque battement : la mesure s'affine, et l'on
     * ne touche plus à rien une fois parti.
     */
    partirA(ms) {
        if (!(ms > 0) || this.phase !== 'title')
            return;
        this.departClasse = ms;
    }
    /** Ce que la classe voit de moi : position, portiques passés, bonnes voies. */
    etatDeClasse() {
        const v = this.cars[0] || {};
        return { x: v.x || 0, y: v.y || 0, angle: v.angle || 0, portiques: this.answeredCount, justes: this.correctCount,
            tour: Math.min(this.maxLaps, v.lap || 1), fini: Boolean(v.finished), phase: this.phase };
    }
    /** Le tour d'essai : un tour (n = 1), ou retour aux tours normaux (null). */
    setTourEssai(n) {
        this.toursEssai = n ? Math.max(1, Math.min(5, Number(n))) : null;
    }
    startRace() {
        this.sound.unlock();
        this.clearInputs();
        if (document.activeElement instanceof HTMLElement) {
            document.activeElement.blur();
        }
        this.canvas.focus();
        this.setupTrackAndCars();
        this.countdownTimer = 2.6;
        this.lastCountdownInt = 4;
        this.setPhase('playing');
        this.sound.startEngine();
        this.emitSnapshot(true);
    }
    pauseRace() {
        if (this.phase !== 'playing')
            return;
        this.clearInputs();
        this.setPhase('paused');
        this.emitSnapshot(true);
    }
    resumeRace() {
        if (this.phase !== 'paused')
            return;
        this.clearInputs();
        this.lastTs = performance.now();
        this.setPhase('playing');
        this.sound.startEngine();
        this.emitSnapshot(true);
    }
    returnToTitle() {
        this.clearInputs();
        this.setPhase('title');
        this.setupTrackAndCars();
        this.emitSnapshot(true);
    }
    getPlayerInput() {
        const k = this.keysHeld;
        // LE POINTEUR TENU s'ajoute au clavier et aux pédales, il ne les
        // remplace pas : la cible se relit à chaque image, car la caméra bouge.
        const s = this.cible && this.cars[0]
            ? (() => {
                const m = ecranVersMonde(this.cible.lx, this.cible.ly, this.viewportW, this.viewportH, this.camX, this.camY, this.camZoom);
                return appuisVersCible(this.cars[0], m.x, m.y);
            })()
            : { up: false, down: false, left: false, right: false, drift: false };
        return {
            up: k.has('ArrowUp') || k.has('KeyW') || k.has('KeyZ') || this.touchInput.up || s.up,
            down: k.has('ArrowDown') || k.has('KeyS') || this.touchInput.down || s.down,
            left: k.has('ArrowLeft') || k.has('KeyA') || k.has('KeyQ') || this.touchInput.left || s.left,
            right: k.has('ArrowRight') || k.has('KeyD') || this.touchInput.right || s.right,
            drift: k.has('Space') || k.has('ShiftLeft') || k.has('ShiftRight') || this.touchInput.drift || s.drift,
            // Le volant proportionnel de la souris, sauf si une flèche (ou le
            // volant au doigt) est tenue : alors c'est elle qui décide.
            steer: this.cible && typeof s.steer === 'number' && !(k.has('ArrowLeft') || k.has('KeyA') || k.has('KeyQ')
                || k.has('ArrowRight') || k.has('KeyD') || this.touchInput.left || this.touchInput.right) ? s.steer : undefined,
        };
    }
    loop = (ts) => {
        const rawDt = (ts - this.lastTs) / 1000;
        this.lastTs = ts;
        const dt = Math.max(0.001, Math.min(rawDt, 0.05));
        // UN JEU QU'ON NE VOIT PLUS NE COURT PLUS : l'élève qui ouvre un autre
        // exercice retrouve sa course en pause, et le processeur respire.
        if (!this.estALEcran()) {
            if (this.phase === 'playing')
                this.pauseRace();
            this.rafId = requestAnimationFrame(this.loop);
            return;
        }
        this.timeSec += dt;
        // LE FEU VERT DE LA CLASSE : le compte à rebours commence trois
        // secondes avant l'heure donnée par le serveur, et finit à l'heure.
        if (this.classe && this.phase === 'title' && this.departClasse && Date.now() >= this.departClasse - 3000) {
            this.startRace();
            this.countdownTimer = Math.max(0.05, (this.departClasse - Date.now()) / 1000);
        }
        if (this.phase === 'title') {
            this.updateSimulation(dt, true);
        }
        else if (this.phase === 'playing') {
            if (this.hitstopTimer > 0) {
                this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
                this.trauma = Math.max(0, this.trauma - dt * 2.2);
                this.particles.update(dt * 0.5);
            }
            else {
                this.updateSimulation(dt, false);
            }
        }
        this.render();
        this.snapshotTimer += dt;
        if (this.snapshotTimer >= 0.09) {
            this.snapshotTimer = 0;
            this.emitSnapshot(false);
        }
        this.rafId = requestAnimationFrame(this.loop);
    };
    /** En ville : le prochain portique, ni trop près ni trop loin de la voiture. */
    poserLePortique(dernier) {
        const v = this.cars[0];
        const p = prochainPortique(this.track.ville, v.x, v.y, Math.random, dernier);
        this.track.gates = [p];
        this.activeGateId = p.id;
    }
    updateSimulation(dt, demoMode) {
        const player = this.cars[0];
        if (!player)
            return;
        // L'ÉCRAN DE DÉPART D'UNE BALADE : la voiture attend, rien ne roule.
        if (demoMode && (this.track.libre || this.classe)) {
            this.camX += (player.x + (this.viewportW >= 900 ? -210 : 0) - this.camX) * Math.min(1, dt * 3);
            this.camY += (player.y - this.camY) * Math.min(1, dt * 3);
            return;
        }
        // Countdown handling before race starts
        let inCountdown = false;
        if (!demoMode && this.countdownTimer > 0) {
            inCountdown = true;
            this.countdownTimer -= dt;
            const curInt = Math.ceil(this.countdownTimer);
            if (curInt < this.lastCountdownInt && curInt >= 1 && curInt <= 3) {
                this.lastCountdownInt = curInt;
                this.sound.playCountdown(false);
                this.emitSnapshot(true);
            }
            if (this.countdownTimer <= 0) {
                this.countdownTimer = 0;
                this.lastCountdownInt = 0;
                this.sound.playCountdown(true);
                this.emitSnapshot(true);
            }
        }
        if (!demoMode && !inCountdown && !player.finished) {
            this.elapsedMs += dt * 1000;
        }
        const playerProgress = player.progress;
        for (const car of this.cars) {
            const prevX = car.x;
            const prevY = car.y;
            let input;
            if (inCountdown) {
                input = { up: false, down: false, left: false, right: false, drift: false };
            }
            else if (demoMode || !car.isPlayer || car.finished) {
                input = computeAiInput(car, playerProgress, this.track, dt, demoMode);
            }
            else {
                input = this.getPlayerInput();
            }
            const ev = stepCarPhysics(car, input, this.track, dt);
            // Drift skid marks & chalk dust
            if ((car.drifting || car.offTrack) && Math.abs(car.speed) > 120) {
                const rx = -Math.sin(car.angle) * 10;
                const ry = Math.cos(car.angle) * 10;
                const bx = -Math.cos(car.angle) * 16;
                const by = -Math.sin(car.angle) * 16;
                if (car.drifting) {
                    this.skids.add(prevX + bx + rx, prevY + by + ry, car.x + bx + rx, car.y + by + ry);
                    this.skids.add(prevX + bx - rx, prevY + by - ry, car.x + bx - rx, car.y + by - ry);
                }
                if (Math.random() < 0.55) {
                    this.particles.spawn(car.x + bx, car.y + by, (Math.random() - 0.5) * 40, (Math.random() - 0.5) * 40, car.offTrack ? 6 : 5, 0.35, car.offTrack ? '#f3e4c6' : '#e2e8f0', 0.55, 3);
                }
            }
            // Boost flame sparks
            if (car.boostTimer > 0 && Math.random() < 0.85) {
                const bx = -Math.cos(car.angle) * 26;
                const by = -Math.sin(car.angle) * 26;
                this.particles.spawn(car.x + bx, car.y + by, -Math.cos(car.angle) * (120 + Math.random() * 80) + (Math.random() - 0.5) * 40, -Math.sin(car.angle) * (120 + Math.random() * 80) + (Math.random() - 0.5) * 40, 5 + Math.random() * 4, 0.26, Math.random() < 0.5 ? '#fde047' : '#f97316', 0.95, 2.2);
            }
            if (!demoMode && ev.bumpedWall && car.isPlayer && ev.bumpIntensity > 0.2) {
                this.sound.playBump(ev.bumpIntensity);
                this.trauma = Math.min(0.65, this.trauma + ev.bumpIntensity * 0.22);
            }
            // Check active Math Gate crossing for player
            if (!demoMode && car.isPlayer && !car.finished && !inCountdown) {
                this.checkPlayerGateCrossing(car);
            }
            // Lap & Finish logic
            if (!demoMode && ev.crossedStartLap && !car.finished) {
                if (car.lap > this.maxLaps) {
                    car.lap = this.maxLaps;
                    car.finished = true;
                    car.finishTimeMs = this.elapsedMs;
                    if (car.isPlayer) {
                        this.handlePlayerFinish();
                    }
                }
                else if (car.isPlayer) {
                    this.sound.playLap();
                    this.callouts.push({
                        text: car.lap === this.maxLaps ? 'DERNIER TOUR !' : `TOUR ${car.lap}/${this.maxLaps}`,
                        x: car.x,
                        y: car.y - 46,
                        vy: -55,
                        life: 1.4,
                        maxLife: 1.4,
                        color: '#fef08a',
                    });
                }
            }
        }
        // Car-to-car collisions
        for (let i = 0; i < this.cars.length; i++) {
            for (let j = i + 1; j < this.cars.length; j++) {
                const hit = resolveCarCollision(this.cars[i], this.cars[j]);
                if (hit > 0.25 && !demoMode && (this.cars[i].isPlayer || this.cars[j].isPlayer)) {
                    this.sound.playBump(hit);
                    this.trauma = Math.min(0.6, this.trauma + hit * 0.16);
                    this.cars[i].hitFlash = 0.05;
                    this.cars[j].hitFlash = 0.05;
                }
            }
        }
        // Update particles, skids, callouts
        this.particles.update(dt);
        this.skids.update(dt);
        for (let i = this.callouts.length - 1; i >= 0; i--) {
            const c = this.callouts[i];
            c.life -= dt;
            c.y += c.vy * dt;
            if (c.life <= 0)
                this.callouts.splice(i, 1);
        }
        // Camera follow with subtle look-ahead (offset on wide title screen so action clears the left panel)
        const focus = demoMode ? this.cars[0] : player;
        const lookAhead = demoMode ? 90 : 120;
        const titleOffsetX = demoMode && this.viewportW >= 900 ? -210 : 0;
        const desiredX = focus.x + Math.cos(focus.angle) * (focus.speed / 450) * lookAhead + titleOffsetX;
        const desiredY = focus.y + Math.sin(focus.angle) * (focus.speed / 450) * lookAhead;
        const damp = 1 - Math.exp(-(demoMode ? 3.5 : 6.2) * dt);
        this.camX += (desiredX - this.camX) * damp;
        this.camY += (desiredY - this.camY) * damp;
        const minDim = Math.min(this.viewportW, this.viewportH);
        const baseZoom = minDim < 560 ? 0.68 : 0.88;
        const speedZoomOffset = demoMode ? -0.05 : -Math.max(0, (Math.abs(focus.speed) - 240) / 1400);
        const targetZoom = baseZoom + speedZoomOffset;
        this.camZoom += (targetZoom - this.camZoom) * Math.min(1, dt * 4);
        this.trauma = Math.max(0, this.trauma - dt * 2.1);
        if (!demoMode) {
            this.sound.updateEngine(Math.abs(player.speed) / 450, player.boostTimer > 0, !inCountdown && !player.finished);
        }
    }
    checkPlayerGateCrossing(player) {
        const gate = this.track.gates.find((g) => g.id === this.activeGateId);
        if (!gate || !this.activeQuestion)
            return;
        const dx = player.x - gate.x;
        const dy = player.y - gate.y;
        const along = dx * gate.tx + dy * gate.ty;
        const lateral = dx * gate.nx + dy * gate.ny;
        // EN VILLE, ON ARRIVE PAR UN BOUT OU PAR L'AUTRE de la rue : la
        // fenêtre est symétrique. La voie se lit à la position, qui ne dépend
        // pas du sens : le panneau touché est celui sous la voiture.
        const dansLaFenetre = this.track.libre
            ? Math.abs(along) <= 40 && Math.abs(lateral) < this.track.roadHalfWidth
            : along >= -24 && along <= 52 && Math.abs(lateral) < this.track.outerHalfWidth;
        if (!dansLaFenetre && this.track.libre)
            this.gateTriggeredThisApproach = false;
        if (dansLaFenetre) {
            if (this.gateTriggeredThisApproach)
                return;
            this.gateTriggeredThisApproach = true;
            const laneIdx = getGateLaneIndex(lateral, this.track.roadHalfWidth);
            this.resolveMathAnswer(laneIdx);
        }
    }
    submitMathChoice(choiceIndex) {
        if (this.phase !== 'playing' || !this.activeQuestion)
            return;
        if (this.cars[0]?.finished)
            return;
        if (choiceIndex < 0 || choiceIndex >= this.activeQuestion.choices.length)
            return;
        this.sound.unlock();
        this.resolveMathAnswer(choiceIndex);
    }
    resolveMathAnswer(laneIdx) {
        const player = this.cars[0];
        const q = this.activeQuestion;
        if (!player || !q)
            return;
        const chosen = q.choices[laneIdx];
        const isCorrect = laneIdx === q.correctIndex;
        const veh = getVehicleDef(player.vehicleId);
        this.answeredCount += 1;
        if (isCorrect) {
            this.correctCount += 1;
            this.streak += 1;
            if (this.streak > this.bestStreak)
                this.bestStreak = this.streak;
            const bonus = 80 + Math.min(5, this.streak) * 20;
            this.score += bonus;
            player.boostTimer = 1.95 * veh.mods.boostDurationMult;
            player.slowTimer = 0;
            player.wobbleTimer = 0;
            this.hitstopTimer = 0.032;
            this.trauma = Math.min(0.7, this.trauma + 0.25);
            this.sound.playCorrectGate(this.streak);
            this.particles.burst(player.x, player.y, 22, ['#facc15', '#22c55e', '#fff9ee', '#f97316'], 80, 270, 4, 9);
            this.callouts.push({
                text: `TURBO +${bonus} pts`,
                subtext: this.streak >= 2 ? `Série ×${this.streak}` : undefined,
                x: player.x,
                y: player.y - 44,
                vy: -65,
                life: 1.25,
                maxLife: 1.25,
                color: '#fef08a',
            });
            this.lastFeedback = {
                type: 'correct',
                chosen,
                correct: q.displayAnswer,
                expression: q.expression,
                streak: this.streak,
                bonusPoints: bonus,
                timestamp: Date.now(),
            };
        }
        else {
            this.streak = 0;
            player.boostTimer = 0;
            player.slowTimer = 1.45;
            player.wobbleTimer = 0.5;
            player.hitFlash = 0.08;
            this.trauma = Math.min(0.75, this.trauma + 0.34);
            this.mistakes.push({
                expression: q.expression,
                correctAnswer: q.displayAnswer,
                chosenAnswer: chosen,
                corrige: q.corrige,
            });
            this.sound.playWrongGate();
            this.particles.burst(player.x, player.y, 14, ['#ef4444', '#fca5a5', '#334155'], 60, 190, 4, 7);
            // LA CORRECTION S'ÉCRIT EN ENTIER : « 9 + ? = 10 » devient
            // « 9 + 1 = 10 », pas « 9 + ? = 10 = 1 ».
            this.callouts.push({
                text: q.corrige || `${q.expression} = ${q.displayAnswer}`,
                x: player.x,
                y: player.y - 44,
                vy: -42,
                life: 1.75,
                maxLife: 1.75,
                color: '#fca5a5',
            });
            this.lastFeedback = {
                type: 'wrong',
                chosen,
                correct: q.displayAnswer,
                corrige: q.corrige,
                expression: q.expression,
                streak: 0,
                bonusPoints: 0,
                timestamp: Date.now(),
            };
        }
        this.surReponse({ question: q, juste: isCorrect, donne: chosen, tour: player.lap });
        if (this.track.libre) {
            // LA BALADE FINIT AU DERNIER CALCUL, pas à une ligne d'arrivée.
            if (this.answeredCount >= this.calculsBalade) {
                player.finished = true;
                player.finishTimeMs = this.elapsedMs;
                this.activeQuestion = null;
                this.handlePlayerFinish();
                return;
            }
            this.poserLePortique(this.activeGateId);
            this.activeQuestion = this.questionSuivante();
            this.gateTriggeredThisApproach = true;   // on est encore dans la rue du portique passé
            this.emitSnapshot(true);
            return;
        }
        this.activeGateId = (this.activeGateId + 1) % this.track.gates.length;
        this.activeQuestion = this.questionSuivante();
        this.gateTriggeredThisApproach = false;
        this.emitSnapshot(true);
    }
    getStandings() {
        const sorted = [...this.cars].sort((a, b) => {
            if (a.finished && b.finished)
                return a.finishTimeMs - b.finishTimeMs;
            if (a.finished)
                return -1;
            if (b.finished)
                return 1;
            return b.progress - a.progress;
        });
        return sorted.map((c, idx) => ({
            id: c.id,
            name: c.name,
            color: c.color,
            isPlayer: c.isPlayer,
            position: idx + 1,
            timeMs: c.finished ? c.finishTimeMs : this.elapsedMs,
            finished: c.finished,
        }));
    }
    handlePlayerFinish() {
        const standings = this.getStandings();
        const playerStanding = standings.find((s) => s.isPlayer);
        const rank = playerStanding?.position ?? 4;
        this.podiumBonus = PODIUM_BONUSES[rank] ?? 15;
        this.score += this.podiumBonus;
        this.sound.playFinish(rank === 1);
        this.setPhase('gameover');
        this.emitSnapshot(true);
        // EN CLASSE, LE TEMPS EST CELUI DE L'HORLOGE MURALE depuis le feu
        // vert : une tablette passée derrière une autre fenêtre ne gagne pas
        // de secondes pendant que les autres roulent.
        const tempsMs = this.classe && this.departClasse ? Math.max(1, Date.now() - this.departClasse) : this.elapsedMs;
        this.surFin({
            rang: rank, voitures: this.cars.length, tempsMs: Math.round(tempsMs), classe: this.classe,
            justes: this.correctCount, repondues: this.answeredCount,
            meilleureSerie: this.bestStreak, score: Math.round(this.score),
            erreurs: [...this.mistakes],
            libre: Boolean(this.track.libre)
        });
    }
    render() {
        const shakeMag = this.trauma * this.trauma * 16;
        const shakeX = (Math.random() - 0.5) * 2 * shakeMag;
        const shakeY = (Math.random() - 0.5) * 2 * shakeMag;
        this.renderer.renderFrame(this.ctx, this.viewportW, this.viewportH, this.track, this.cars, this.activeGateId, this.activeQuestion, this.skids, this.particles, this.callouts, this.camX, this.camY, this.camZoom, shakeX, shakeY, this.timeSec, this.phase === 'title', this.decor);
        const fantomes = this.classe ? voituresFantomes(this.fantomes()) : [];
        if (fantomes.length)
            this.renderer.dessinerFantomes(this.ctx, this.viewportW, this.viewportH, fantomes, this.camX, this.camY, this.camZoom, this.timeSec);
        if (this.minimapCanvas && this.phase === 'playing') {
            const mctx = this.minimapCanvas.getContext('2d');
            if (mctx) {
                this.renderer.renderMinimap(mctx, this.minimapCanvas.width, this.minimapCanvas.height, this.track, [...fantomes, ...this.cars], this.activeGateId);
            }
        }
        if (this.track.libre && this.phase === 'playing')
            this.dessinerLaFleche();
    }
    /**
     * EN VILLE, UNE FLÈCHE MONTRE LE PROCHAIN PORTIQUE : elle tourne autour
     * de la voiture, et s'efface quand le portique est à l'écran.
     */
    dessinerLaFleche() {
        const v = this.cars[0];
        const g = this.track.gates[0];
        if (!v || !g || !this.activeQuestion)
            return;
        const dx = g.x - v.x;
        const dy = g.y - v.y;
        const d = Math.hypot(dx, dy);
        const ecranX = this.viewportW / 2 + (v.x - this.camX) * this.camZoom;
        const ecranY = this.viewportH / 2 + (v.y - this.camY) * this.camZoom;
        const gx = this.viewportW / 2 + (g.x - this.camX) * this.camZoom;
        const gy = this.viewportH / 2 + (g.y - this.camY) * this.camZoom;
        if (gx > 40 && gx < this.viewportW - 40 && gy > 140 && gy < this.viewportH - 40)
            return;
        const a = Math.atan2(dy, dx);
        const ctx = this.ctx;
        ctx.save();
        ctx.translate(ecranX + Math.cos(a) * 62, ecranY + Math.sin(a) * 62);
        ctx.rotate(a);
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#1c1917';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(22, 0);
        ctx.lineTo(-10, -16);
        ctx.lineTo(-4, 0);
        ctx.lineTo(-10, 16);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        ctx.save();
        ctx.font = '800 15px Outfit, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(20, 14, 10, 0.9)';
        const texte = `${Math.round(d / 10)} m`;
        const tx = ecranX + Math.cos(a) * 100;
        const ty = ecranY + Math.sin(a) * 100;
        ctx.strokeText(texte, tx, ty);
        ctx.fillStyle = '#fef9c3';
        ctx.fillText(texte, tx, ty);
        ctx.restore();
    }
    emitSnapshot(_force) {
        const player = this.cars[0];
        const standings = this.getStandings();
        const playerStanding = standings.find((s) => s.isPlayer);
        const rank = playerStanding?.position ?? 1;
        const snap = {
            phase: this.phase,
            trackId: this.trackId,
            decor: this.decor,
            countdown: this.countdownTimer > 0 ? Math.ceil(this.countdownTimer) : -1,
            elapsedMs: this.elapsedMs,
            speedKmh: Math.round(Math.abs(player?.speed ?? 0) * 0.34),
            lap: Math.min(this.maxLaps, player?.lap ?? 1),
            libre: Boolean(this.track.libre),
            calculsBalade: this.calculsBalade || 0,
            maxLaps: this.maxLaps,
            position: rank,
            totalCars: this.cars.length,
            score: Math.round(this.score),
            podiumBonus: this.podiumBonus,
            selectedVehicleId: this.records.selectedVehicle,
            streak: this.streak,
            bestStreak: this.bestStreak,
            answeredCount: this.answeredCount,
            correctCount: this.correctCount,
            wrongWay: Boolean(player?.wrongWay),
            boostActive: Boolean((player?.boostTimer ?? 0) > 0),
            slowActive: Boolean((player?.slowTimer ?? 0) > 0),
            muted: this.sound.isMuted(),
            activeQuestion: this.activeQuestion,
            lastFeedback: this.lastFeedback,
            standings,
            mistakes: [...this.mistakes],
            playerFinished: Boolean(player?.finished),
            progress: player?.progress ?? 0,
            pilotePointeur: Boolean(this.cible),
            playerRank: rank,
        };
        this.onSnapshot(snap);
    }
}
