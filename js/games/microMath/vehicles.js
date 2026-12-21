export const VEHICLES = [
    {
        id: 'classique',
        name: 'Mini Classique',
        tagline: 'Équilibrée et maniable',
        price: 0,
        color: '#e63946',
        stripeColor: '#fff6e5',
        accentColor: '#9f1239',
        bodyStyle: 'coupe',
        stats: { speed: 70, accel: 72, grip: 74, turbo: 68 },
        mods: {
            maxSpeedMult: 1.0,
            accelMult: 1.0,
            gripMult: 1.0,
            turnRateMult: 1.0,
            boostSpeedMult: 1.0,
            boostDurationMult: 1.0,
            offTrackKeep: 0.68,
        },
    },
    {
        id: 'coccinelle',
        name: 'Coccinelle Agile',
        tagline: 'Virages serrés et précision',
        price: 250,
        color: '#0d9488',
        stripeColor: '#f0fdfa',
        accentColor: '#115e59',
        bodyStyle: 'beetle',
        stats: { speed: 68, accel: 82, grip: 92, turbo: 72 },
        mods: {
            maxSpeedMult: 0.99,
            accelMult: 1.12,
            gripMult: 1.26,
            turnRateMult: 1.14,
            boostSpeedMult: 1.02,
            boostDurationMult: 1.05,
            offTrackKeep: 0.72,
        },
    },
    {
        id: 'pickup',
        name: 'Pick-up Bureau',
        tagline: 'Solide même hors de la piste',
        price: 450,
        color: '#ea580c',
        stripeColor: '#fef3c7',
        accentColor: '#334155',
        bodyStyle: 'pickup',
        stats: { speed: 77, accel: 84, grip: 72, turbo: 78 },
        mods: {
            maxSpeedMult: 1.05,
            accelMult: 1.14,
            gripMult: 0.96,
            turnRateMult: 0.98,
            boostSpeedMult: 1.04,
            boostDurationMult: 1.1,
            offTrackKeep: 0.86,
        },
    },
    {
        id: 'muscle',
        name: 'Muscle V8',
        tagline: 'Vitesse pure et gros turbo',
        price: 750,
        color: '#2563eb',
        stripeColor: '#facc15',
        accentColor: '#1e3a8a',
        bodyStyle: 'muscle',
        stats: { speed: 91, accel: 80, grip: 68, turbo: 90 },
        mods: {
            maxSpeedMult: 1.12,
            accelMult: 1.08,
            gripMult: 0.88,
            turnRateMult: 0.96,
            boostSpeedMult: 1.11,
            boostDurationMult: 1.22,
            offTrackKeep: 0.68,
        },
    },
    {
        id: 'buggy',
        name: 'Buggy Équerre',
        tagline: 'Accélération éclair et grip',
        price: 1100,
        color: '#16a34a',
        stripeColor: '#d9f99d',
        accentColor: '#14532d',
        bodyStyle: 'buggy',
        stats: { speed: 86, accel: 93, grip: 95, turbo: 86 },
        mods: {
            maxSpeedMult: 1.09,
            accelMult: 1.22,
            gripMult: 1.3,
            turnRateMult: 1.15,
            boostSpeedMult: 1.08,
            boostDurationMult: 1.18,
            offTrackKeep: 0.84,
        },
    },
    {
        id: 'formule',
        name: 'Formule Compas',
        tagline: 'Fusée de poche ultime',
        price: 1600,
        color: '#f59e0b',
        stripeColor: '#1e293b',
        accentColor: '#111827',
        bodyStyle: 'formula',
        stats: { speed: 98, accel: 95, grip: 90, turbo: 100 },
        mods: {
            maxSpeedMult: 1.18,
            accelMult: 1.28,
            gripMult: 1.22,
            turnRateMult: 1.12,
            boostSpeedMult: 1.16,
            boostDurationMult: 1.32,
            offTrackKeep: 0.72,
        },
    },
];
export function getVehicleDef(id) {
    return VEHICLES.find((v) => v.id === id) ?? VEHICLES[0];
}
export function isValidVehicleId(id) {
    return typeof id === 'string' && VEHICLES.some((v) => v.id === id);
}
export function tryPurchaseVehicle(bankPoints, unlockedVehicles, vehicleId) {
    const vehicle = getVehicleDef(vehicleId);
    if (unlockedVehicles.includes(vehicleId)) {
        return {
            success: false,
            reason: 'already_owned',
            bankPoints,
            unlockedVehicles,
            selectedVehicle: vehicleId,
        };
    }
    if (bankPoints < vehicle.price) {
        return {
            success: false,
            reason: 'insufficient_funds',
            bankPoints,
            unlockedVehicles,
            selectedVehicle: unlockedVehicles[0] ?? 'classique',
        };
    }
    return {
        success: true,
        bankPoints: bankPoints - vehicle.price,
        unlockedVehicles: [...unlockedVehicles, vehicleId],
        selectedVehicle: vehicleId,
    };
}
