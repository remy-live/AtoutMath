// LE PLATEAU DES NOMBRES, EN ENTRAÎNEMENT — l'écran.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY : « il faut un mode entrainement où l'élève s'entraine tout seul et ou
// on explique, étape par étape car ils n'ont pas compris ».
//
// DEUX TEMPS, ET L'ORDRE COMPTE :
//
//   1. LA LEÇON. Un petit plateau, quatre ronds qui ne bougent que quand on le
//      leur demande, et sept étapes qu'on avance soi-même. Chaque étape fait
//      FAIRE un geste (choisir un nombre, aller sur une case) avant de passer
//      à la suivante : une explication qu'on lit sans rien faire ne s'apprend
//      pas. Le cœur est la question renversée « 7 × ? = 56 », puis le cas où
//      son nombre ne marche pas — et qu'il faut changer.
//
//   2. L'ENTRAÎNEMENT. Huit manches, sans chrono, sans adversaire. Une seule
//      case se prend, avec un seul des ronds. Un essai à côté n'est pas puni :
//      il déroule l'explication, une phrase à la fois, et l'on recommence.
//
// MÊME DÉCOR QUE LA VRAIE PARTIE : les classes `pdn-` de la grille, des cases
// et des ronds sont reprises telles quelles. L'élève doit reconnaître le jeu
// de la classe en sortant de l'entraînement, et non découvrir un autre écran.
//
// CET ÉCRAN NE DÉCIDE AUCUNE RÈGLE : qui prend quoi vient de `core/plateau.js`,
// les manches et les phrases de `core/plateauEntrainement.js`.

import { prendLaCible } from '../core/plateau.js';
import { expliquer, tableJusqua, tirerUneManche, bilan } from '../core/plateauEntrainement.js';
import { makeRng, shortId } from '../core/ids.js';

const COLONNES = 7;
const LIGNES = 4;
const MANCHES = 8;
const GLISSE_MS = 480;

const echapper = (s) => String(s).replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// LA LEÇON, ÉCRITE POUR LES DEUX OPÉRATIONS. Les nombres sont fixes : c'est
// l'exemple de Rémy (7 et 8 sur le 56), et une leçon dont les nombres changent
// à chaque fois ne se raconte pas d'un élève à l'autre.
const LECONS = {
    '×': { moi: 7, c1: 56, c2: 45, aide: { nom: 'Inès', n: 5, porter: 9 } },
    '+': { moi: 7, c1: 15, c2: 17, aide: { nom: 'Léo', n: 8, porter: 9 } }
};
const PARTENAIRES = [{ nom: 'Léo', n: 8 }, { nom: 'Inès', n: 5 }, { nom: 'Sam', n: 6 }];

export function ouvrirLEntrainement(o = {}) {
    const op = o.operation === '+' ? '+' : '×';
    const signe = op;
    const quoi = o.quoi || {};
    const rng = makeRng(o.graine || shortId(6));
    const minuteurs = new Set();
    const attendre = (ms, f) => {
        const t = setTimeout(() => { minuteurs.delete(t); f(); }, ms);
        minuteurs.add(t);
    };

    const voile = document.createElement('div');
    voile.className = `pdn-voile pde-voile${o.hote ? ' pdn-voile--cadre' : ''}`;
    voile.innerHTML = `
        <div class="pdn-carte pde-carte">
            <div class="pde-haut">
                <b class="pde-titre">Entraînement — pas à pas</b>
                <span class="pde-etape" data-etape></span>
            </div>
            <div class="pdn-terrain pde-terrain" data-terrain>
                <div class="pdn-grille" data-grille role="img"
                     aria-label="Le plateau de l'entraînement"></div>
                <div class="pdn-pions" data-pions></div>
            </div>
            <div class="pde-bulle" data-bulle aria-live="polite"></div>
        </div>`;
    (o.hote || document.body).appendChild(voile);
    const el = (s) => voile.querySelector(s);
    const terrain = el('[data-terrain]');
    const grille = el('[data-grille]');
    const zonePions = el('[data-pions]');
    const bulle = el('[data-bulle]');
    const etiquette = el('[data-etape]');
    for (const e of [terrain, grille]) {
        e.style.setProperty('--pdn-colonnes', String(COLONNES));
        e.style.setProperty('--pdn-lignes', String(LIGNES));
    }

    const cases = [];
    for (let y = 0; y < LIGNES; y++) {
        for (let x = 0; x < COLONNES; x++) {
            const c = document.createElement('button');
            c.type = 'button';
            c.className = 'pdn-case pde-case';
            c.dataset.x = String(x);
            c.dataset.y = String(y);
            c.setAttribute('aria-label', `Case ${x + 1}, ${y + 1}`);
            grille.appendChild(c);
            cases.push(c);
        }
    }
    const caseEn = (x, y) => cases[y * COLONNES + x];

    // ── LE PLATEAU DU MOMENT ─────────────────────────────────────────────
    let cibles = [];          // { valeur, x, y, prise }
    let pions = [];           // { nom, n, x, y, moi, el }
    let peutBouger = false;
    let surArrivee = null;    // ce qui se passe quand MON rond arrive sur une case

    const moi = () => pions.find(p => p.moi);

    const peindre = () => {
        for (const c of cases) {
            c.className = 'pdn-case pde-case';
            c.innerHTML = '';
        }
        for (const ci of cibles) {
            const c = caseEn(ci.x, ci.y);
            c.classList.add(ci.prise ? 'pde-case--prise' : 'pdn-case--cible');
            if (ci.montre) c.classList.add('pde-case--montre');
            c.innerHTML = `<span class="pdn-valeur">${ci.valeur}</span>`;
            c.setAttribute('aria-label', `Case ${ci.valeur}`);
        }
        terrain.classList.toggle('pde-terrain--actif', peutBouger);
    };

    const placer = (p) => {
        // Deux ronds réunis se décalent un peu : les deux nombres restent lisibles.
        p.el.style.left = `${((p.x + 0.5 + (p.ox || 0)) / COLONNES) * 100}%`;
        p.el.style.top = `${((p.y + 0.5 + (p.oy || 0)) / LIGNES) * 100}%`;
        p.el.querySelector('[data-nb]').textContent = String(p.n);
    };

    const poserLePlateau = (desCibles, desPions) => {
        zonePions.innerHTML = '';
        cibles = desCibles.map(c => ({ ...c, prise: false, montre: false }));
        pions = desPions.map(p => {
            const d = document.createElement('div');
            d.className = `pdn-pion pde-pion pdn-pion--${p.moi ? 0 : 1}${p.moi ? ' pdn-pion--moi' : ''}`;
            d.innerHTML = `<span class="pdn-nb-pion" data-nb></span><span class="pdn-nom">${echapper(p.nom)}</span>`;
            zonePions.appendChild(d);
            const pion = { ...p, el: d };
            placer(pion);
            return pion;
        });
        peindre();
    };

    const glisser = (p, x, y, puis) => {
        p.x = x;
        p.y = y;
        placer(p);
        attendre(GLISSE_MS, () => puis && puis());
    };

    const allerVers = (x, y) => {
        if (!peutBouger) return;
        const m = moi();
        if (!m || (m.x === x && m.y === y)) return;
        peutBouger = false;
        m.ox = 0;
        m.oy = 0;
        peindre();
        glisser(m, x, y, () => {
            const ci = cibles.find(c => c.x === x && c.y === y && !c.prise);
            if (surArrivee) surArrivee(ci || null);
            if (!ci) { peutBouger = true; peindre(); }
        });
    };

    const auDoigt = (e) => {
        const c = e.target.closest('.pde-case');
        if (!c) return;
        allerVers(Number(c.dataset.x), Number(c.dataset.y));
    };
    grille.addEventListener('click', auDoigt);

    const FLECHES = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
    const auClavier = (e) => {
        if (!voile.isConnected || !FLECHES[e.key] || !peutBouger) return;
        if (e.target && /input|textarea|select/i.test(e.target.tagName)) return;
        const m = moi();
        const [dx, dy] = FLECHES[e.key];
        const x = Math.max(0, Math.min(COLONNES - 1, m.x + dx));
        const y = Math.max(0, Math.min(LIGNES - 1, m.y + dy));
        e.preventDefault();
        allerVers(x, y);
    };
    document.addEventListener('keydown', auClavier);

    // ── LA BULLE : une phrase, des boutons ───────────────────────────────
    const dire = (html, boutons = []) => {
        bulle.innerHTML = `<div class="pde-texte">${html}</div>`
            + (boutons.length ? `<div class="pde-boutons">${boutons.map((b, i) =>
                `<button type="button" class="pde-bouton${b.principal ? ' pde-bouton--principal' : ''}" data-b="${i}">${echapper(b.texte)}</button>`).join('')}</div>` : '');
        bulle.querySelectorAll('[data-b]').forEach(btn => {
            btn.addEventListener('click', () => boutons[Number(btn.dataset.b)].puis(btn));
        });
        const premier = bulle.querySelector('.pde-bouton--principal') || bulle.querySelector('[data-b]');
        if (premier && o.focus !== false) premier.focus({ preventScroll: true });
    };

    /** La table de n en pastilles, la cible (ou ses deux voisines) en couleur. */
    const tableEnPastilles = (n, cible) => {
        const t = tableJusqua(n, cible, op);
        const dedans = t.some(x => x.valeur === cible);
        const avant = t.filter(x => x.valeur < cible).at(-1);
        const apres = t.find(x => x.valeur > cible);
        return `<span class="pde-table">${t.map(x => {
            const cls = x.valeur === cible ? ' pde-pastille--oui'
                : (!dedans && (x === avant || x === apres)) ? ' pde-pastille--autour' : '';
            return `<span class="pde-pastille${cls}">${n} ${signe} ${x.facteur} = ${x.valeur}</span>`;
        }).join('')}</span>`;
    };

    /** Les étapes d'une explication, l'une après l'autre, puis `fin`. */
    const deroulerExplication = (n, cible, avant, fin, texteFin) => {
        const { etapes } = expliquer(n, cible, op);
        let k = 0;
        const montrer = () => {
            const vues = etapes.slice(0, k + 1).map((e, i) => {
                const tbl = (op === '×' && i === 1) ? tableEnPastilles(n, cible) : '';
                return `<p class="pde-pas"><span class="pde-num">${i + 1}</span>${echapper(e)}${tbl}</p>`;
            }).join('');
            const dernier = k >= etapes.length - 1;
            dire((avant ? `<p class="pde-chapeau">${avant}</p>` : '') + vues, [dernier
                ? { texte: texteFin || 'Continuer', principal: true, puis: fin }
                : { texte: 'Étape suivante ▸', principal: true, puis: () => { k++; montrer(); } }]);
        };
        montrer();
    };

    const prendre = (ci, partenaire, puis) => {
        const m = moi();
        // Côte à côte, et un peu plus bas : le nombre de la case reste au-dessus.
        m.ox = -0.24;
        m.oy = 0.14;
        placer(m);
        partenaire.ox = 0.24;
        partenaire.oy = 0.14;
        glisser(partenaire, ci.x, ci.y, () => {
            ci.prise = true;
            peindre();
            puis();
        });
    };

    // ════════════════════════════ LA LEÇON ════════════════════════════
    const L = LECONS[op];
    const leconPlateau = () => {
        poserLePlateau(
            [{ valeur: L.c1, x: 3, y: 1 }, { valeur: L.c2, x: 3, y: 3 }],
            [{ nom: 'Toi', n: L.moi, x: 0, y: 1, moi: true },
                ...PARTENAIRES.map((p, i) => ({ ...p, x: 6, y: i }))]
        );
    };
    const parNom = (nom) => pions.find(p => p.nom === nom);
    const choixDeNombres = (liste, bon, question, faux, puisBon) => {
        dire(question, liste.map(v => ({
            texte: String(v),
            puis: (btn) => {
                if (v === bon) { puisBon(); return; }
                btn.classList.add('pde-bouton--faux');
                btn.disabled = true;
                faux(v);
            }
        })));
    };

    const lecon = [
        () => {
            leconPlateau();
            etiquette.textContent = 'Leçon 1 / 7';
            dire(`Tu es le rond <b class="pde-bleu">bleu entouré</b> : tu portes le <b>${L.moi}</b>.
                Les ronds orange sont tes partenaires : ${PARTENAIRES.map(p => `${p.nom} porte <b>${p.n}</b>`).join(', ')}.`,
            [{ texte: 'Suivant ▸', principal: true, puis: suivante }]);
        },
        () => {
            etiquette.textContent = 'Leçon 2 / 7';
            cibles[0].montre = true;
            peindre();
            dire(`Pour prendre une case, il faut être <b>DEUX</b> dessus, et que vos deux nombres,
                ${op === '×' ? 'multipliés' : 'additionnés'}, donnent le nombre écrit sur la case.
                Ici : le <b>${L.c1}</b>.`,
            [{ texte: 'Suivant ▸', principal: true, puis: suivante }]);
        },
        () => {
            etiquette.textContent = 'Leçon 3 / 7';
            const bon = expliquer(L.moi, L.c1, op).manque;
            const q = (extra = '') => `C'est la question à l'envers : tu ne cherches pas le résultat, tu cherches
                <b>ce qui manque</b>.<br><span class="pde-grand">${L.moi} ${signe} ? = ${L.c1}</span>${extra}`;
            const poser = (extra) => choixDeNombres(PARTENAIRES.map(p => p.n).sort((a, b) => a - b), bon, q(extra),
                (v) => poser(`<p class="pde-faux">${L.moi} ${signe} ${v} = ${op === '×' ? L.moi * v : L.moi + v}, pas ${L.c1}.</p>`
                    + (op === '×' ? `<p class="pde-pas">Récite la table de ${L.moi} jusqu'à ${L.c1} :${tableEnPastilles(L.moi, L.c1)}</p>` : '')),
                suivante);
            poser('');
        },
        () => {
            etiquette.textContent = 'Leçon 4 / 7';
            cibles[0].montre = false;
            const bon = expliquer(L.moi, L.c1, op).manque;
            const p = PARTENAIRES.find(x => x.n === bon);
            peutBouger = true;
            peindre();
            dire(`Oui : <b>${L.moi} ${signe} ${bon} = ${L.c1}</b>. C'est ${p.nom} qui porte le ${bon}.
                <br>Va sur le <b>${L.c1}</b> : touche la case, ou les flèches. ${p.nom} te rejoindra.`);
            surArrivee = (ci) => {
                if (!ci || ci.valeur !== L.c1) {
                    dire(`Ce n'est pas le ${L.c1}. Va sur la case <b>${L.c1}</b>.`);
                    return;
                }
                surArrivee = null;
                prendre(ci, parNom(p.nom), () => dire(`<span class="pde-grand pde-oui">${L.moi} ${signe} ${bon} = ${L.c1} ✓</span>
                    Vous êtes deux sur le ${L.c1} : vous le prenez !`,
                [{ texte: 'Suivant ▸', principal: true, puis: suivante }]));
            };
        },
        () => {
            etiquette.textContent = 'Leçon 5 / 7';
            cibles[1].montre = true;
            peindre();
            const repondre = (dit) => deroulerExplication(L.moi, L.c2,
                dit === 'non' ? '<b>Exact.</b> Regarde pourquoi :' : '<b>Non.</b> Regarde pourquoi :', suivante);
            dire(`Et le <b>${L.c2}</b> ? Tu portes toujours le ${L.moi}.<br>Ton ${L.moi} peut-il prendre le ${L.c2}, avec un des ronds ?`,
                [{ texte: 'Oui', puis: () => repondre('oui') }, { texte: 'Non', puis: () => repondre('non') }]);
        },
        () => {
            etiquette.textContent = 'Leçon 6 / 7';
            const a = L.aide;
            const q = (extra = '') => `Quand ton nombre ne marche pas, <b>tu en changes</b>.
                ${a.nom} porte le <b>${a.n}</b>. Quel nombre dois-tu porter pour faire ${L.c2} avec ${a.nom} ?
                <br><span class="pde-grand">${a.n} ${signe} ? = ${L.c2}</span>${extra}`;
            const poser = (extra) => choixDeNombres([a.porter - 2, a.porter - 1, a.porter], a.porter, q(extra),
                (v) => poser(`<p class="pde-faux">${a.n} ${signe} ${v} = ${op === '×' ? a.n * v : a.n + v}, pas ${L.c2}.</p>`
                    + (op === '×' ? `<p class="pde-pas">Récite la table de ${a.n} :${tableEnPastilles(a.n, L.c2)}</p>` : '')),
                () => {
                    const m = moi();
                    m.n = a.porter;
                    placer(m);
                    m.el.classList.add('pde-pion--change');
                    suivante();
                });
            poser('');
        },
        () => {
            etiquette.textContent = 'Leçon 7 / 7';
            const a = L.aide;
            cibles[1].montre = false;
            peutBouger = true;
            peindre();
            dire(`Tu portes maintenant le <b>${a.porter}</b> (dans la vraie partie, on change de nombre en bas de l'écran).
                <br>Va sur le <b>${L.c2}</b> : ${a.nom} te rejoindra.`);
            surArrivee = (ci) => {
                if (!ci || ci.valeur !== L.c2) {
                    dire(`Va sur la case <b>${L.c2}</b>.`);
                    return;
                }
                surArrivee = null;
                prendre(ci, parNom(a.nom), () => dire(`<span class="pde-grand pde-oui">${a.porter} ${signe} ${a.n} = ${L.c2} ✓</span>
                    Tu as compris le jeu. Maintenant, à toi : ${MANCHES} manches, <b>sans aide</b>.`,
                [{ texte: 'Commencer l\'entraînement ▸', principal: true, puis: () => entrainement(1) }]));
            };
        }
    ];
    let pas = 0;
    const suivante = () => { pas++; lecon[pas](); };

    // ════════════════════════════ L'ENTRAÎNEMENT ════════════════════════════
    let prises = 0;
    let aCote = 0;
    const PLACES = [[2, 0], [4, 1], [2, 2], [4, 3], [3, 1], [3, 3], [2, 3], [4, 0]];
    const entrainement = (n) => {
        if (n === 1) { prises = 0; aCote = 0; }
        if (n > MANCHES) { fin(); return; }
        etiquette.textContent = `Manche ${n} / ${MANCHES}`;
        const m = tirerUneManche(rng, op, quoi);
        const places = rng.shuffle(PLACES).slice(0, 3);
        poserLePlateau(
            m.cibles.map((v, i) => ({ valeur: v, x: places[i][0], y: places[i][1] })),
            [{ nom: 'Toi', n: m.moi, x: 0, y: 1, moi: true },
                ...m.robots.map((r, i) => ({ nom: PARTENAIRES[i].nom, n: r, x: 6, y: i }))]
        );
        let essaiACote = false;
        const consigne = () => dire(`Tu portes le <b>${m.moi}</b>. Une seule case se prend, avec un seul des ronds.
            Trouve-la, et va dessus.`,
        [{ texte: 'Aide', puis: () => dire(`Pour chaque case, pose-toi la question : <b>${m.moi} ${signe} ? = la case</b>.
            Puis regarde si un rond porte ce « ? ».`
            + (op === '×' ? `<p class="pde-pas">La table de ${m.moi} :${tableEnPastilles(m.moi, Math.max(...m.cibles))}</p>` : '')
            + `<p class="pde-pas">Les ronds portent ${m.robots.join(', ')}.</p>`,
        [{ texte: 'J\'y retourne', principal: true, puis: consigne }]) }]);
        peutBouger = true;
        peindre();
        consigne();
        // CE QUE LE PROFESSEUR VOIT AU DIRECT : chaque essai, juste ou à côté.
        const question = `Tu portes ${m.moi} : quelle case prendre ? (${m.cibles.join(', ')})`;
        const attendu = `${m.bonne} (${m.moi} ${signe} ${m.partenaire})`;
        surArrivee = (ci) => {
            if (!ci) { consigne(); return; }
            const avec = pions.find(p => !p.moi && prendLaCible(ci.valeur, [m.moi, p.n], op));
            if (o.surEssai) o.surEssai({ juste: !!avec, question, attendu, donne: String(ci.valeur) });
            if (avec) {
                surArrivee = null;
                if (!essaiACote) prises++;
                prendre(ci, avec, () => dire(`<span class="pde-grand pde-oui">${m.moi} ${signe} ${avec.n} = ${ci.valeur} ✓</span>
                    ${avec.nom} porte le ${avec.n} : vous prenez le ${ci.valeur}.`,
                [{ texte: n < MANCHES ? 'Manche suivante ▸' : 'Voir le bilan ▸', principal: true, puis: () => entrainement(n + 1) }]));
                return;
            }
            essaiACote = true;
            aCote++;
            const { manque } = expliquer(m.moi, ci.valeur, op);
            const chapeau = manque
                ? `Il te faudrait un <b>${manque}</b>… et aucun rond ne le porte.`
                : `Le <b>${ci.valeur}</b> ne se prend pas avec ton ${m.moi}.`;
            deroulerExplication(m.moi, ci.valeur, chapeau, () => { peutBouger = true; peindre(); consigne(); },
                'Choisir une autre case');
        };
    };

    const fin = () => {
        etiquette.textContent = 'Bilan';
        peutBouger = false;
        peindre();
        const boutons = [
            { texte: 'Recommencer l\'entraînement', principal: !o.surPartie, puis: () => entrainement(1) },
            { texte: 'Revoir la leçon', puis: () => { pas = 0; lecon[0](); } }
        ];
        if (o.surPartie) boutons.unshift({ texte: 'Jouer la vraie partie ▸', principal: true, puis: () => o.surPartie() });
        dire(`<span class="pde-grand">${echapper(bilan(prises, aCote))}</span>`, boutons);
        if (o.surBilan) o.surBilan({ prises, aCote });
    };

    if (o.directEntrainement) entrainement(1);
    else lecon[0]();

    return {
        // Le voile, pour qu'un hôte y pose sa sortie (le tutoriel de classe).
        element: voile,
        fermer() {
            for (const t of minuteurs) clearTimeout(t);
            minuteurs.clear();
            document.removeEventListener('keydown', auClavier);
            grille.removeEventListener('click', auDoigt);
            voile.remove();
        },
        // Pour les sondes : où l'on en est, sans fouiller le DOM.
        etat: () => ({ pas, prises, aCote, moi: moi() && { n: moi().n, x: moi().x, y: moi().y },
            cibles: cibles.map(c => ({ ...c })), peutBouger })
    };
}

/**
 * LE CHOIX À L'OUVERTURE : s'entraîner, ou jouer. Deux grandes cartes, et la
 * première dit en une ligne ce qu'on y apprend — un élève qui n'a pas compris
 * doit savoir où aller sans qu'on le lui dise.
 */
export function ouvrirLeChoix(o = {}) {
    const voile = document.createElement('div');
    voile.className = `pdn-voile pde-voile${o.hote ? ' pdn-voile--cadre' : ''}`;
    voile.innerHTML = `
        <div class="pdn-carte pde-carte pde-choix">
            <b class="pde-titre">Le Plateau des Nombres</b>
            <div class="pde-cartes">
                <button type="button" class="pde-carte-choix" data-choix="entrainement">
                    <span class="pde-carte-titre">🎯 S'entraîner, pas à pas</span>
                    <span>Seul, sans chrono. On t'explique comment trouver avec qui prendre une case :
                        <span class="pde-insecable">${o.operation === '+' ? '7 + ? = 15' : '7 × ? = 56'}</span>.</span>
                </button>
                <button type="button" class="pde-carte-choix" data-choix="partie">
                    <span class="pde-carte-titre">🏁 Jouer la partie</span>
                    <span>Bleus contre Orange, en temps limité.</span>
                </button>
            </div>
        </div>`;
    (o.hote || document.body).appendChild(voile);
    const surClic = (e) => {
        const b = e.target.closest('[data-choix]');
        if (b && o.puis) o.puis(b.dataset.choix);
    };
    voile.addEventListener('click', surClic);
    return { fermer() { voile.removeEventListener('click', surClic); voile.remove(); } };
}
