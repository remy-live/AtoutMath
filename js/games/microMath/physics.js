import { getVehicleDef } from './vehicles.js';
import { surLaRoute, dansLEau, heurterLesMaisons } from './ville.js';
export const CAR_BASE_MAX_SPEED = 450; // px/s
export const CAR_BOOST_MAX_SPEED = 695; // px/s
export const CAR_SLOW_MAX_SPEED = 240; // px/s
export const CAR_ACCEL = 640; // px/s^2
export const CAR_BRAKE = 580; // px/s^2
export const CAR_REVERSE_MAX = 190;
export const CAR_TURN_RATE = 3.35; // rad/s at good speed
export function normalizeAngle(a) {
    let out = a;
    while (out > Math.PI)
        out -= Math.PI * 2;
    while (out < -Math.PI)
        out += Math.PI * 2;
    return out;
}
export function findClosestSample(x, y, track, hintIndex) {
    const pts = track.points;
    const n = pts.length;
    let bestIdx = 0;
    let bestDistSq = Infinity;
    if (hintIndex !== undefined && hintIndex >= 0 && hintIndex < n) {
        const window = 24;
        for (let offset = -window; offset <= window; offset++) {
            const idx = (hintIndex + offset + n) % n;
            const dx = x - pts[idx].x;
            const dy = y - pts[idx].y;
            const dSq = dx * dx + dy * dy;
            if (dSq < bestDistSq) {
                bestDistSq = dSq;
                bestIdx = idx;
            }
        }
        if (bestDistSq > 420 * 420) {
            for (let i = 0; i < n; i++) {
                const dx = x - pts[i].x;
                const dy = y - pts[i].y;
                const dSq = dx * dx + dy * dy;
                if (dSq < bestDistSq) {
                    bestDistSq = dSq;
                    bestIdx = i;
                }
            }
        }
    }
    else {
        for (let i = 0; i < n; i++) {
            const dx = x - pts[i].x;
            const dy = y - pts[i].y;
            const dSq = dx * dx + dy * dy;
            if (dSq < bestDistSq) {
                bestDistSq = dSq;
                bestIdx = i;
            }
        }
    }
    const p = pts[bestIdx];
    const signedLateral = (x - p.x) * p.nx + (y - p.y) * p.ny;
    return {
        index: bestIdx,
        dist: Math.sqrt(bestDistSq),
        signedLateral,
    };
}
export function getGateLaneIndex(lateral, roadHalfWidth) {
    const third = (roadHalfWidth * 2) / 3;
    if (lateral < -roadHalfWidth + third)
        return 0;
    if (lateral > roadHalfWidth - third)
        return 2;
    return 1;
}
export function stepCarPhysics(car, input, track, dt) {
    const events = {
        crossedStartLap: false,
        bumpedWall: false,
        bumpIntensity: 0,
    };
    const mods = car.isPlayer
        ? getVehicleDef(car.vehicleId).mods
        : {
            maxSpeedMult: 0.94,
            accelMult: 0.98,
            gripMult: 1.0,
            turnRateMult: 1.0,
            boostSpeedMult: 1.0,
            boostDurationMult: 1.0,
            offTrackKeep: 0.68,
        };
    if (car.boostTimer > 0)
        car.boostTimer = Math.max(0, car.boostTimer - dt);
    if (car.slowTimer > 0)
        car.slowTimer = Math.max(0, car.slowTimer - dt);
    if (car.wobbleTimer > 0)
        car.wobbleTimer = Math.max(0, car.wobbleTimer - dt);
    if (car.hitFlash > 0)
        car.hitFlash = Math.max(0, car.hitFlash - dt);
    const fx = Math.cos(car.angle);
    const fy = Math.sin(car.angle);
    const rx = -fy;
    const ry = fx;
    let forwardVel = car.vx * fx + car.vy * fy;
    let lateralVel = car.vx * rx + car.vy * ry;
    const prevIdx = car.sampleIndex;
    // EN VILLE, PAS DE LIGNE MÉDIANE : on est sur la route, ou pas (l'herbe
    // des parcs et l'eau freinent ; les maisons arrêtent, plus bas).
    const closestBefore = track.libre ? null : findClosestSample(car.x, car.y, track, prevIdx);
    car.offTrack = track.libre
        ? !surLaRoute(track.ville, car.x, car.y)
        : Math.abs(closestBefore.signedLateral) > track.roadHalfWidth + 6;
    let maxSpeed = CAR_BASE_MAX_SPEED * mods.maxSpeedMult * (car.isPlayer ? 1 : car.aiSkill + 0.08);
    if (car.boostTimer > 0) {
        maxSpeed = CAR_BOOST_MAX_SPEED * mods.boostSpeedMult;
    }
    else if (car.slowTimer > 0) {
        maxSpeed = CAR_SLOW_MAX_SPEED;
    }
    else if (car.offTrack) {
        maxSpeed = maxSpeed * mods.offTrackKeep;
    }
    // LA VITESSE RÉGLÉE PAR LE PROFESSEUR (Rémy : « il faudrait pouvoir
    // régler la vitesse dans les réglages »). Elle vaut pour TOUTES les
    // voitures, turbo compris : la course reste juste, et l'élève a plus de
    // temps pour lire le calcul. L'accélération suit, sinon une voiture lente
    // atteindrait sa vitesse en un éclair et paraîtrait bridée.
    const reglee = Number.isFinite(car.vitesseMult) ? car.vitesseMult : 1;
    maxSpeed *= reglee;
    const accelBoost = (car.boostTimer > 0 ? 1.55 : 1.0) * mods.accelMult * Math.sqrt(reglee);
    if (input.up) {
        forwardVel += CAR_ACCEL * accelBoost * dt;
    }
    else if (input.down) {
        if (forwardVel > 25) {
            forwardVel -= CAR_BRAKE * dt;
        }
        else {
            forwardVel -= CAR_ACCEL * 0.52 * dt;
        }
    }
    else {
        const drag = car.offTrack ? (track.libre && dansLEau(track.ville, car.x, car.y) ? 5 : 2.8) : 1.25;
        forwardVel *= Math.exp(-drag * dt);
        if (Math.abs(forwardVel) < 4)
            forwardVel = 0;
    }
    if (car.boostTimer > 0 && forwardVel < maxSpeed * 0.82 && !input.down) {
        forwardVel += 520 * dt;
    }
    if (forwardVel > maxSpeed) {
        forwardVel += (maxSpeed - forwardVel) * Math.min(1, dt * 6);
    }
    if (forwardVel < -CAR_REVERSE_MAX) {
        forwardVel = -CAR_REVERSE_MAX;
    }
    let steerInput = 0;
    if (input.left)
        steerInput -= 1;
    if (input.right)
        steerInput += 1;
    // LE VOLANT DE LA SOURIS EST PROPORTIONNEL (conduite.js) : il remplace le
    // tout-ou-rien des flèches quand il est donné.
    if (typeof input.steer === 'number' && Number.isFinite(input.steer))
        steerInput = Math.max(-1, Math.min(1, input.steer));
    const wobbleOffset = car.wobbleTimer > 0 ? Math.sin(car.wobbleTimer * 28) * 0.55 : 0;
    car.steerAngle += (steerInput * 0.48 - car.steerAngle) * Math.min(1, dt * 16);
    const speedFactor = Math.min(1, Math.abs(forwardVel) / 105);
    const reverseSign = forwardVel >= -5 ? 1 : -1;
    const driftTurnMult = input.drift && Math.abs(forwardVel) > 170 ? 1.22 : 1.0;
    car.angle = normalizeAngle(car.angle +
        (steerInput * driftTurnMult + wobbleOffset) *
            CAR_TURN_RATE *
            mods.turnRateMult *
            speedFactor *
            reverseSign *
            dt);
    const nfx = Math.cos(car.angle);
    const nfy = Math.sin(car.angle);
    const nrx = -nfy;
    const nry = nfx;
    const isDrifting = (input.drift && Math.abs(steerInput) > 0 && Math.abs(forwardVel) > 175) ||
        Math.abs(lateralVel) > 110;
    car.drifting = isDrifting && !car.offTrack;
    const baseGrip = car.offTrack ? 4.2 : isDrifting ? 3.8 : 9.4;
    const grip = baseGrip * mods.gripMult;
    lateralVel *= Math.exp(-grip * dt);
    car.vx = nfx * forwardVel + nrx * lateralVel;
    car.vy = nfy * forwardVel + nry * lateralVel;
    car.speed = forwardVel;
    car.x += car.vx * dt;
    car.y += car.vy * dt;
    if (track.libre) {
        // LA BALADE : les maisons arrêtent la voiture, le bord du monde aussi ;
        // ni murs de piste, ni tours. `progress` devient la route parcourue,
        // en fractions de `totalLength` (le tour d'essai la lit).
        const choc = heurterLesMaisons(track.ville, car);
        if (choc > 0) {
            events.bumpedWall = true;
            events.bumpIntensity = choc;
        }
        car.x = Math.max(40, Math.min(track.worldWidth - 40, car.x));
        car.y = Math.max(40, Math.min(track.worldHeight - 40, car.y));
        car.parcouru = (car.parcouru || 0) + Math.abs(forwardVel) * dt;
        car.progress = car.parcouru / track.totalLength;
        car.wrongWay = false;
        return events;
    }
    const closestAfter = findClosestSample(car.x, car.y, track, closestBefore.index);
    const maxLat = track.outerHalfWidth - car.radius;
    if (Math.abs(closestAfter.signedLateral) > maxLat) {
        const pt = track.points[closestAfter.index];
        const sign = Math.sign(closestAfter.signedLateral);
        const excess = Math.abs(closestAfter.signedLateral) - maxLat;
        car.x -= pt.nx * sign * excess;
        car.y -= pt.ny * sign * excess;
        const vDotN = car.vx * pt.nx * sign + car.vy * pt.ny * sign;
        if (vDotN > 0) {
            events.bumpedWall = true;
            events.bumpIntensity = Math.min(1, vDotN / 260);
            car.vx -= pt.nx * sign * vDotN * 1.45;
            car.vy -= pt.ny * sign * vDotN * 1.45;
            car.vx *= 0.84;
            car.vy *= 0.84;
        }
    }
    car.x = Math.max(40, Math.min(track.worldWidth - 40, car.x));
    car.y = Math.max(40, Math.min(track.worldHeight - 40, car.y));
    const n = track.points.length;
    const newIdx = closestAfter.index;
    const ptNow = track.points[newIdx];
    car.sampleIndex = newIdx;
    const align = Math.cos(car.angle) * ptNow.tx + Math.sin(car.angle) * ptNow.ty;
    car.wrongWay = align < -0.35 && Math.abs(forwardVel) > 65;
    // LE TOUR SE JUGE SUR LE POINT ATTEINT AVANT CETTE IMAGE. Le jeu reçu
    // mettait d'abord ce point à jour, puis testait la ligne : au passage, il
    // valait déjà 2 au lieu de 236, la condition « plus loin que 72 % du
    // tour » n'était jamais vraie, et AUCUNE voiture ne bouclait un tour
    // (mesuré : 90 s de course, quatre voitures, toujours « tour 1 »). La
    // course ne finissait jamais.
    const plusLoinAvant = car.furthestSampleInLap;
    const deltaForward = (newIdx - car.furthestSampleInLap + n) % n;
    if (deltaForward > 0 && deltaForward < 35) {
        car.furthestSampleInLap = newIdx;
    }
    if (prevIdx > n * 0.8 && newIdx < n * 0.15 && plusLoinAvant > n * 0.72) {
        car.lap += 1;
        car.furthestSampleInLap = newIdx;
        car.lastGatePassedId = -1;
        events.crossedStartLap = true;
    }
    const normalizedFrac = newIdx > n * 0.85 && car.furthestSampleInLap < n * 0.2 ? 0 : newIdx / n;
    car.progress = (car.lap - 1) + normalizedFrac;
    return events;
}
export function resolveCarCollision(a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dist = Math.hypot(dx, dy);
    const minDist = a.radius + b.radius;
    if (dist === 0 || dist >= minDist)
        return 0;
    const nx = dx / dist;
    const ny = dy / dist;
    const overlap = minDist - dist;
    a.x -= nx * overlap * 0.5;
    a.y -= ny * overlap * 0.5;
    b.x += nx * overlap * 0.5;
    b.y += ny * overlap * 0.5;
    const rvx = b.vx - a.vx;
    const rvy = b.vy - a.vy;
    const velAlongNormal = rvx * nx + rvy * ny;
    if (velAlongNormal > 0)
        return 0;
    const restitution = 0.55;
    const j = (-(1 + restitution) * velAlongNormal) / 2;
    a.vx -= j * nx;
    a.vy -= j * ny;
    b.vx += j * nx;
    b.vy += j * ny;
    return Math.min(1, Math.abs(velAlongNormal) / 240);
}
export function createInitialCars(track, maxLaps, playerVehicleId = 'classique') {
    const pv = getVehicleDef(playerVehicleId);
    const specs = [
        {
            id: 'player',
            name: 'Toi',
            isPlayer: true,
            vehicleId: pv.id,
            bodyStyle: pv.bodyStyle,
            color: pv.color,
            stripeColor: pv.stripeColor,
            accentColor: pv.accentColor,
            skill: 1,
            lane: -52,
            back: 40,
        },
        {
            id: 'ai-blue',
            name: 'Léo',
            isPlayer: false,
            vehicleId: 'muscle',
            bodyStyle: 'muscle',
            color: '#2563eb',
            stripeColor: '#e0f2fe',
            accentColor: '#1e3a8a',
            skill: 0.92,
            lane: 52,
            back: 40,
        },
        {
            id: 'ai-gold',
            name: 'Maya',
            isPlayer: false,
            vehicleId: 'coccinelle',
            bodyStyle: 'beetle',
            color: '#eab308',
            stripeColor: '#1f2937',
            accentColor: '#854d0e',
            skill: 0.87,
            lane: -52,
            back: 128,
        },
        {
            id: 'ai-green',
            name: 'Noé',
            isPlayer: false,
            vehicleId: 'pickup',
            bodyStyle: 'pickup',
            color: '#16a34a',
            stripeColor: '#f0fdf4',
            accentColor: '#14532d',
            skill: 0.82,
            lane: 52,
            back: 128,
        },
    ];
    const n = track.points.length;
    return specs.map((spec) => {
        const startIdx = (n - Math.round(spec.back / (track.totalLength / n))) % n;
        const p = track.points[startIdx];
        return {
            id: spec.id,
            name: spec.name,
            isPlayer: spec.isPlayer,
            vehicleId: spec.vehicleId,
            bodyStyle: spec.bodyStyle,
            color: spec.color,
            stripeColor: spec.stripeColor,
            accentColor: spec.accentColor,
            x: p.x + p.nx * spec.lane,
            y: p.y + p.ny * spec.lane,
            vx: 0,
            vy: 0,
            angle: p.angle,
            angularVel: 0,
            steerAngle: 0,
            speed: 0,
            radius: 19,
            lap: 1,
            maxLaps,
            finished: false,
            finishTimeMs: 0,
            sampleIndex: startIdx,
            furthestSampleInLap: 0,
            progress: -spec.back / track.totalLength,
            boostTimer: 0,
            slowTimer: 0,
            wobbleTimer: 0,
            hitFlash: 0,
            offTrack: false,
            wrongWay: false,
            drifting: false,
            lastGatePassedId: -1,
            aiSkill: spec.skill,
            aiLaneOffset: spec.lane,
            aiTargetLaneOffset: spec.lane,
            aiLaneTimer: 1.5,
            activeGateId: 0,
        };
    });
}
export function applyVehicleToCar(car, vehicleId) {
    const v = getVehicleDef(vehicleId);
    car.vehicleId = v.id;
    car.bodyStyle = v.bodyStyle;
    car.color = v.color;
    car.stripeColor = v.stripeColor;
    car.accentColor = v.accentColor;
}
export function computeAiInput(car, playerProgress, track, dt, demoMode) {
    const n = track.points.length;
    car.aiLaneTimer -= dt;
    if (car.aiLaneTimer <= 0) {
        car.aiLaneTimer = 1.6 + Math.random() * 2.2;
        const choices = [-track.roadHalfWidth * 0.62, 0, track.roadHalfWidth * 0.62];
        car.aiTargetLaneOffset = choices[Math.floor(Math.random() * choices.length)];
    }
    car.aiLaneOffset += (car.aiTargetLaneOffset - car.aiLaneOffset) * Math.min(1, dt * 1.8);
    const lookAheadSamples = demoMode ? 9 : 8;
    const targetIdx = (car.sampleIndex + lookAheadSamples) % n;
    const tp = track.points[targetIdx];
    const targetX = tp.x + tp.nx * car.aiLaneOffset;
    const targetY = tp.y + tp.ny * car.aiLaneOffset;
    const desiredAngle = Math.atan2(targetY - car.y, targetX - car.x);
    const diff = normalizeAngle(desiredAngle - car.angle);
    let throttle = true;
    if (!demoMode) {
        const gap = car.progress - playerProgress;
        if (gap > 0.35 && Math.random() < 0.38) {
            throttle = false;
        }
        else if (Math.abs(diff) > 0.95 && car.speed > 270) {
            throttle = false;
        }
    }
    else if (Math.abs(diff) > 0.85 && car.speed > 290) {
        throttle = false;
    }
    return {
        up: throttle,
        down: Math.abs(diff) > 1.3 && car.speed > 220,
        left: diff < -0.09,
        right: diff > 0.09,
        drift: Math.abs(diff) > 0.55 && car.speed > 260,
    };
}
