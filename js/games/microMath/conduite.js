// MICRO MATH — CONDUIRE EN SUIVANT LA SOURIS (ou le doigt sur la piste).
//
// Rémy, 21 décembre : « ca peut aussi suivre la souris ». La voiture se
// conduit en MAINTENANT le clic (ou le doigt) sur la piste : elle tourne vers
// le pointeur et avance tant qu'il est loin d'elle ; on lâche, elle roule sur
// son élan. Pourquoi pas « suivre sans clic » : la souris posée immobile sur
// l'écran, pendant que l'élève conduit au clavier, deviendrait une cible que
// la voiture rejoindrait toute seule.
//
// Ce module est PUR (ni document, ni canevas) : il traduit une cible en
// appuis — les mêmes que le clavier —, et la physique de Rémy fait le reste.

/** Ramène un angle dans ]−π ; π]. */
const ramener = (a) => {
    let x = a;
    while (x > Math.PI) x -= Math.PI * 2;
    while (x <= -Math.PI) x += Math.PI * 2;
    return x;
};

/** En dessous de cette distance (unités du monde), la voiture est arrivée. */
export const ARRIVEE_CIBLE = 60;

/**
 * LES APPUIS QUI MÈNENT LA VOITURE VERS (cx, cy).
 *
 * @param {{x:number, y:number, angle:number, speed:number}} voiture
 * @returns {{up:boolean, down:boolean, left:boolean, right:boolean, drift:boolean}}
 */
export function appuisVersCible(voiture, cx, cy) {
    const dx = cx - voiture.x;
    const dy = cy - voiture.y;
    const distance = Math.hypot(dx, dy);
    if (distance < ARRIVEE_CIBLE) {
        // Arrivée : on freine si l'on va vite, sinon on laisse rouler.
        return { up: false, down: voiture.speed > 140, left: false, right: false, drift: false, steer: 0 };
    }
    const ecart = ramener(Math.atan2(dy, dx) - voiture.angle);
    const virage = Math.abs(ecart);
    // LE VOLANT EST PROPORTIONNEL. Rémy : « que ca tourne mieux quand ca suit
    // la souris ». Le volant était en tout-ou-rien, comme une flèche du
    // clavier : braqué à fond dès 4°, puis lâché, puis rebraqué.
    const steer = Math.max(-1, Math.min(1, ecart / BRAQUAGE_PLEIN));
    // ET L'ON LÈVE LE PIED DANS LES VIRAGES, comme un conducteur : la voiture
    // tournait à fond de train, et le rayon du virage croît avec la vitesse.
    // Mesuré (tools/tmp/simSouris.mjs) : lancée, elle dépassait de 118 à
    // 132 px l'axe de la rue où l'on voulait tourner — la demi-rue en fait
    // 130 : elle finissait dans les maisons d'en face.
    const vitesseVoulue = virage < 0.35 ? Infinity : virage < 0.9 ? 300 : 190;
    // CIBLE DERRIÈRE, OU VIRAGE SERRÉ À VIVE ALLURE : on freine.
    const freiner = (virage > 2.3 && voiture.speed > 160) || voiture.speed > vitesseVoulue + 60;
    return {
        up: !freiner && voiture.speed < vitesseVoulue,
        down: freiner,
        left: steer < -0.05,
        right: steer > 0.05,
        drift: false,
        steer
    };
}

/** L'écart (en radians) à partir duquel le volant est braqué à fond. */
export const BRAQUAGE_PLEIN = 0.45;

/** Le point du monde sous un point de l'écran, par la caméra du moteur. */
export function ecranVersMonde(lx, ly, largeur, hauteur, camX, camY, zoom) {
    return { x: camX + (lx - largeur / 2) / zoom, y: camY + (ly - hauteur / 2) / zoom };
}
