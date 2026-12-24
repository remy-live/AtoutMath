// LE STUDIO SCRATCH — les lutins et les décors.
//
// NOTRE CHAT, PAS CELUI DE SCRATCH : le leur est une marque. Il a deux poses,
// comme le leur, pour que « costume suivant » dans une boucle le fasse marcher.
//
// LES AUTRES LUTINS SONT CEUX DU MOT SECRET (Fluent Emoji, licence MIT, voir
// vendor/fluent-emoji/) : deux cents dessins déjà au dépôt, chargés seulement
// quand on en choisit un.
//
// UN COSTUME EST UN NOM, pas une image : un projet reste un petit texte, qu'on
// enregistre et qu'on envoie.

const N = '#2b2b3a';
const chat = (p1, p2, queue) => `<g stroke="${N}" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"><path d="${queue}" fill="none" stroke="#e08a2e" stroke-width="8"/><path d="${p2}" fill="#d9822b"/><ellipse cx="42" cy="66" rx="25" ry="16" fill="#f2a03d"/><ellipse cx="45" cy="72" rx="14" ry="8" fill="#ffe3b8" stroke="none"/><path d="${p1}" fill="#f2a03d"/><path d="M45 25L43 5l17 11zM80 18l12-15 3 21z" fill="#f2a03d"/><path d="M47.500 20l-1-9 8 5zM85 17l5.500-7 1.300 9.500z" fill="#ffc9a3" stroke="none"/><ellipse cx="69" cy="35" rx="28" ry="23" fill="#f2a03d"/><path d="M66 13v7M73 13v6M59.500 15l1.500 5" fill="none" stroke="#c46f1f" stroke-width="3"/><ellipse cx="76" cy="45" rx="17" ry="11" fill="#ffe3b8" stroke="none"/><ellipse cx="62" cy="32" rx="6.500" ry="8" fill="#fff"/><ellipse cx="82" cy="32" rx="6.500" ry="8" fill="#fff"/><path d="M74 41h7l-3.500 4z" fill="${N}"/><path d="M77.500 45c0 5-7 5-8.500 1.500M77.500 45c0 5 7 5 8.500 1.500M55 43l-12-1M55 47l-11 4M93 43l6-2" fill="none"/></g><circle cx="64" cy="33" r="3.200" fill="${N}"/><circle cx="84" cy="33" r="3.200" fill="${N}"/>`;
const DESSINES = {
    chat: [100, 100, chat('M52 76l4 16h11l-3-6-5-13zM30 78l-9 13h11l8-10z', 'M44 78l2 13h9l-3-15zM24 74l-4 9 7 5 7-10z', 'M18 62C4 60 3 44 10 36')],
    chat2: [100, 100, chat('M56 74l13 14 8-5-13-15zM34 79l-3 13h11l4-12z', 'M46 78l-7 13h11l5-11zM24 72L9 80l4 8 17-7z', 'M18 62C2 66-1 50 6 42')],
    balle: [48, 48, '<circle cx="24" cy="24" r="21" fill="#e4483a" stroke="#8f2318" stroke-width="3"/><ellipse cx="17" cy="15" rx="6" ry="4" fill="#fff" opacity=".6"/>'],
    'balle-bleue': [48, 48, '<circle cx="24" cy="24" r="21" fill="#2f6fd0" stroke="#173f7d" stroke-width="3"/><ellipse cx="17" cy="15" rx="6" ry="4" fill="#fff" opacity=".6"/>'],
    carre: [60, 60, '<path d="M4 4H56V56H4z" fill="#2f9e5b" stroke="#17593a" stroke-width="4"/>'],
    raquette: [110, 22, '<rect x="2" y="2" width="106" height="18" rx="9" fill="#8a4bc0" stroke="#4d2272" stroke-width="3"/>'],
    fleche: [80, 56, '<path d="M4 18H44V4l32 24-32 24V38H4z" fill="#eaa50e" stroke="#7d5600" stroke-width="4" stroke-linejoin="round"/>'],
    crayon: [92, 26, '<path d="M4 13L22 4H76a9 9 0 0 1 0 18H22z" fill="#ffd34d" stroke="#5a4300" stroke-width="2.500" stroke-linejoin="round"/><path d="M4 13L22 4v18z" fill="#ffe9c9" stroke="#5a4300" stroke-width="2.500" stroke-linejoin="round"/><path d="M4 13l6-3v6z" fill="#2b2b3a"/><path d="M70 4v18" stroke="#5a4300" stroke-width="2.500"/>'],
    coeur: [60, 56, '<path d="M30 52C-6 26 8 2 21 4c6 1 9 7 9 7s3-6 9-7c13-2 27 22-9 48z" fill="#e4483a" stroke="#8f2318" stroke-width="3"/>']
};
const FLUENT = 'dolphin fish tropical-fish turtle octopus crab bat black-cat monkey lion elephant penguin fox frog hedgehog horse rooster pig unicorn t-rex honeybee butterfly spider ghost robot alien astronaut person-mage rocket airplane helicopter automobile train sailboat ship motor-boat balloon soccer-ball star full-moon sun snowflake red-apple watermelon bread cookie cupcake money-bag coin crown key locked gem-stone trophy bell drum guitar deciduous-tree cactus evergreen-tree house-with-garden castle rock magnifying-glass-tilted-left light-bulb magnet basketball';

const fond = (s, f = '#fff') => `<rect width="480" height="360" fill="${f}"/>${s}`;
const repere = () => { let s = ''; for (let x = -220; x <= 220; x += 20) s += `<path d="M${240 + x} 0V360" stroke="${x % 100 ? '#dbe3f0' : '#b5c3dc'}"/>`; for (let y = -160; y <= 160; y += 20) s += `<path d="M0 ${180 - y}H480" stroke="${y % 100 ? '#dbe3f0' : '#b5c3dc'}"/>`; s += '<path d="M240 0V360M0 180H480" stroke="#55607a" stroke-width="1.600"/>'; for (const x of [-200, -100, 100, 200]) s += `<text x="${240 + x}" y="194" text-anchor="middle">${String(x).replace('-', '−')}</text>`; for (const y of [-100, 100]) s += `<text x="234" y="${184 - y}" text-anchor="end">${String(y).replace('-', '−')}</text>`; return `<g fill="#55607a" font-family="Outfit,Arial" font-size="11">${s}<text x="234" y="194" text-anchor="end">0</text></g>`; };
export const FONDS = {
    'fond-blanc': ['Blanc', fond('')],
    'fond-repere': ['Repère', fond(repere())],
    'fond-carreaux': ['Carreaux', fond(Array.from({ length: 24 }, (_, i) => `<path d="M${i * 20} 0V360" stroke="#cfe0f5"/>`).join('') + Array.from({ length: 18 }, (_, i) => `<path d="M0 ${i * 20}H480" stroke="#cfe0f5"/>`).join(''))],
    'fond-prairie': ['Prairie', fond('<circle cx="400" cy="70" r="34" fill="#ffd84d"/><g fill="#fff"><ellipse cx="110" cy="80" rx="46" ry="18"/><ellipse cx="140" cy="68" rx="32" ry="20"/><ellipse cx="280" cy="112" rx="40" ry="14"/></g><path d="M0 250Q120 190 250 240T480 220V360H0z" fill="#7fc96b"/><path d="M0 290Q160 240 320 285T480 275V360H0z" fill="#5bb04a"/>', '#a9defc')],
    'fond-nuit': ['Espace', fond(Array.from({ length: 70 }, (_, i) => `<circle cx="${(i * 137) % 480}" cy="${(i * 89 + i * i * 7) % 360}" r="${i % 7 ? 1.2 : 2.2}" fill="#fff" opacity="${.4 + (i % 5) * .14}"/>`).join('') + '<circle cx="390" cy="80" r="36" fill="#d8dcea"/><circle cx="378" cy="70" r="7" fill="#b9bfd3"/><circle cx="402" cy="94" r="9" fill="#b9bfd3"/>', '#161c3a')],
    'fond-mer': ['Mer', fond('<path d="M0 0H480V120H0z" fill="#bfe6fb"/><path d="M0 120q20-14 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0V360H0z" fill="#2f8fcf"/><path d="M0 330Q120 300 240 326T480 318V360H0z" fill="#ecd59a"/>', '#2f8fcf')],
    'fond-desert': ['Désert', fond('<circle cx="80" cy="70" r="30" fill="#ffcf4a"/><path d="M0 230Q140 170 270 225T480 210V360H0z" fill="#e8c27a"/><path d="M0 280Q170 235 330 285T480 270V360H0z" fill="#d9a85a"/>', '#ffe6bd')],
    'fond-ardoise': ['Tableau', fond('<rect x="12" y="12" width="456" height="312" rx="6" fill="#1f5a43"/><path d="M12 336H468" stroke="#caa06a" stroke-width="14"/>', '#a87a45')]
};
export const LUTINS = [...Object.keys(DESSINES).filter(n => n !== 'chat2'), ...FLUENT.split(' ')];
const NOMS = { chat: 'Chat', balle: 'Balle', 'balle-bleue': 'Balle bleue', carre: 'Carré', raquette: 'Raquette', fleche: 'Flèche', crayon: 'Crayon', coeur: 'Cœur', dolphin: 'Dauphin', fish: 'Poisson', 'tropical-fish': 'Poisson rayé', turtle: 'Tortue', octopus: 'Pieuvre', crab: 'Crabe', bat: 'Chauve-souris', 'black-cat': 'Chat noir', monkey: 'Singe', lion: 'Lion', elephant: 'Éléphant', penguin: 'Manchot', fox: 'Renard', frog: 'Grenouille', hedgehog: 'Hérisson', horse: 'Cheval', rooster: 'Coq', pig: 'Cochon', unicorn: 'Licorne', 't-rex': 'Dinosaure', honeybee: 'Abeille', butterfly: 'Papillon', spider: 'Araignée', ghost: 'Fantôme', robot: 'Robot', alien: 'Martien', astronaut: 'Astronaute', 'person-mage': 'Magicien', rocket: 'Fusée', airplane: 'Avion', helicopter: 'Hélicoptère', automobile: 'Voiture', train: 'Train', sailboat: 'Voilier', ship: 'Navire', 'motor-boat': 'Bateau', balloon: 'Ballon', 'soccer-ball': 'Ballon de foot', star: 'Étoile', 'full-moon': 'Lune', sun: 'Soleil', snowflake: 'Flocon', 'red-apple': 'Pomme', watermelon: 'Pastèque', bread: 'Pain', cookie: 'Biscuit', cupcake: 'Gâteau', 'money-bag': 'Trésor', coin: 'Pièce', crown: 'Couronne', key: 'Clé', locked: 'Cadenas', 'gem-stone': 'Diamant', trophy: 'Coupe', bell: 'Cloche', drum: 'Tambour', guitar: 'Guitare', 'deciduous-tree': 'Arbre', cactus: 'Cactus', 'evergreen-tree': 'Sapin', 'house-with-garden': 'Maison', castle: 'Château', rock: 'Rocher', 'magnifying-glass-tilted-left': 'Loupe', 'light-bulb': 'Ampoule', magnet: 'Aimant', basketball: 'Ballon de basket' };
export const nomDuLutin = (d) => NOMS[d] || d;

let fluent = null;
/** Le SVG d'un costume ou d'un décor : { w, h, svg }. Les emojis ne se chargent qu'à la première demande. */
export async function dessinDe(nom) {
    const emballer = (w, h, s) => ({ w, h, svg: `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg>` });
    if (FONDS[nom]) return emballer(480, 360, FONDS[nom][1]);
    if (DESSINES[nom]) return emballer(...DESSINES[nom]);
    fluent ||= import('../motSecret/dessins.js').then(m => m.DESSINS);
    const s = (await fluent)[nom];
    if (!s) return emballer(...DESSINES.balle);
    return { w: 84, h: 84, svg: `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="84" height="84" viewBox="0 0 32 32">${s}</svg>` };
}
