// MICRO-DÉFIS — LES QUESTIONS, sans écran.
//
// ───────────────────────────────────────────────────────────────────────────
//
// Les deux banques de la page de Rémy (remarque 113), portées telles quelles :
// `MentalBank` (le calcul mental, de la 6e à la 3e) et `GeoBank` (les figures
// codées et les solides). Elles vivent ici, hors du jeu, pour que l'épreuve
// (`tests/microDefis.test.mjs`) puisse tirer chaque épreuve des centaines de
// fois — c'est ainsi que les défauts ci-dessous ont été trouvés, et c'est ainsi
// qu'ils ne reviendront pas.
//
// CE QUI A ÉTÉ CORRIGÉ, ET POURQUOI — le reste n'a pas bougé :
//
//   · PRIORITÉS : la bonne réponse était tirée avec quatre leurres, puis la
//     liste coupée à quatre. Une manche sur cinq, elle n'y était plus : la
//     manche était impossible. `avecLaReponse` la garde toujours.
//   · « ORDRE CROISSANT » EN 3e : 2³ et √64 valent tous deux 8, et la page les
//     départageait par une valeur truquée (8,01). Deux valeurs égales ne se
//     rangent pas : on n'en tire plus deux (`valeursDistinctes`).
//   · DES PROPOSITIONS EN DOUBLE : un carré de côté 4 a un périmètre et une
//     aire de 16 ; un rectangle de 6 sur 3, 18 et 18 ; le triangle 3-4-5
//     proposait 7 deux fois et 5 deux fois. Toute réponse passe maintenant par
//     `assainir` : propositions distinctes, la bonne toujours présente,
//     complétées jusqu'à quatre. Et les cas connus sont réparés à la source.
//   · « COMPLÈTE À 0 » tirait parfois 0 : « 0 + (?) = 0 » se répond sans rien.
//   · LES CODAGES admettaient deux bonnes réponses (un losange codé est aussi
//     un parallélogramme) : on demande le nom LE PLUS PRÉCIS.
//   · LE PROGRAMME DE CHAQUE CLASSE : l'angle manquant d'un triangle et l'aire
//     du disque sont de 5e, le prisme de 5e, la pyramide de 4e, les propriétés
//     des diagonales de 5e. Voir aussi `EPREUVES_PAR_NIVEAU`.
//   · LE VRAI SIGNE MOINS et pas de parenthèse sur un positif (« −8 + (5) »).
//   · LE HASARD EST INJECTABLE (`poserAlea`) : l'épreuve rejoue les tirages.

import { avecLeVraiMoins, relatif, relatifEnPar } from '../core/signeMoins.js';

let alea = Math.random;
/** Pour les épreuves : un générateur à graine à la place de `Math.random`. */
export function poserAlea(f) { alea = typeof f === 'function' ? f : Math.random; }

  /* ==========================================================================
     2. OUTILS MATHÉMATIQUES
     ========================================================================== */
  const randInt = (min, max) => Math.floor(alea() * (max - min + 1)) + min;
  const pick = (arr) => arr[Math.floor(alea() * arr.length)];
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(alea() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const fmtDec = (n) => Number(n.toFixed(2)).toString().replace('.', ',');

  function makeNumericDistractors(correct, count = 3, stepList = [1, 2, 5, 10]) {
    const set = new Set([correct]);
    let guard = 0;
    while (set.size < count + 1 && guard < 90) {
      guard++;
      const delta = pick(stepList) * (alea() < 0.5 ? 1 : -1);
      const cand = Number((correct + delta).toFixed(2));
      if (cand !== correct) set.add(cand);
    }
    while (set.size < count + 1) set.add(correct + set.size * 3);
    return shuffle(Array.from(set));
  }

  /* ==========================================================================
     3. BANQUE DE CALCUL MENTAL PROCÉDURAL (6ème -> 3ème)
     ========================================================================== */
  const MentalBankBrute = {
    getQuickCalc(grade, diff) {
      if (grade === '6') {
        if (diff === 1) {
          if (alea() < 0.5) {
            const a = randInt(3, 9), b = randInt(4, 9);
            return { expr: `${a} × ${b} = ?`, ans: a * b, fmt: (v) => `${v}`, pool: makeNumericDistractors(a * b, 3, [1, 2, 3, a, b]) };
          }
          const a = randInt(14, 48), b = randInt(6, 29);
          return { expr: `${a} + ${b} = ?`, ans: a + b, fmt: (v) => `${v}`, pool: makeNumericDistractors(a + b, 3, [1, 2, 10]) };
        }
        if (diff === 2) {
          const mode = randInt(0, 2);
          if (mode === 0) {
            const b = randInt(4, 9), q = randInt(4, 9), a = b * q;
            return { expr: `${a} ÷ ${b} = ?`, ans: q, fmt: (v) => `${v}`, pool: makeNumericDistractors(q, 3, [1, 2, 3]) };
          }
          if (mode === 1) {
            const a = randInt(42, 85), b = randInt(13, 38);
            return { expr: `${a} − ${b} = ?`, ans: a - b, fmt: (v) => `${v}`, pool: makeNumericDistractors(a - b, 3, [1, 2, 10]) };
          }
          const a = randInt(12, 45) / 10, b = randInt(11, 35) / 10;
          const ans = Number((a + b).toFixed(1));
          return { expr: `${fmtDec(a)} + ${fmtDec(b)} = ?`, ans, fmt: (v) => fmtDec(v), pool: makeNumericDistractors(ans, 3, [0.1, 0.2, 1]) };
        }
        const a = randInt(11, 24), b = pick([11, 12, 15, 25]);
        return { expr: `${a} × ${b} = ?`, ans: a * b, fmt: (v) => `${v}`, pool: makeNumericDistractors(a * b, 3, [5, 10, 15, 25]) };
      }

      if (grade === '5') {
        if (diff === 1) {
          const a = randInt(2, 9), b = randInt(-9, -2);
          return { expr: `${a} + (${b}) = ?`, ans: a + b, fmt: (v) => `${v}`, pool: makeNumericDistractors(a + b, 3, [1, 2, 4]) };
        }
        if (diff === 2) {
          const a = randInt(-9, -2), b = randInt(-8, -2);
          return { expr: `${a} + (${b}) = ?`, ans: a + b, fmt: (v) => `${v}`, pool: makeNumericDistractors(a + b, 3, [1, 2, 4]) };
        }
        const a = randInt(-6, 7), b = randInt(-8, -2);
        return { expr: `${relatif(a)} − (${b}) = ?`, ans: a - b, fmt: (v) => `${v}`, pool: makeNumericDistractors(a - b, 3, [1, 2, 4]) };
      }

      if (grade === '4') {
        if (diff === 1) {
          const a = randInt(-7, -2), b = randInt(3, 8);
          return { expr: `(${a}) × ${b} = ?`, ans: a * b, fmt: (v) => `${v}`, pool: makeNumericDistractors(a * b, 3, [2, 3, 6, Math.abs(a * b) * 2]) };
        }
        if (diff === 2) {
          const a = randInt(-8, -2), b = randInt(-7, -2);
          return { expr: `(${a}) × (${b}) = ?`, ans: a * b, fmt: (v) => `${v}`, pool: makeNumericDistractors(a * b, 3, [2, 4, 6, a * b * 2]) };
        }
        const b = pick([-6, -5, -4, -3, 4, 5]), q = randInt(-8, -2), a = b * q;
        return { expr: `(${a}) ÷ (${b}) = ?`, ans: q, fmt: (v) => `${v}`, pool: makeNumericDistractors(q, 3, [1, 2, Math.abs(q) * 2]) };
      }

      // 3ème
      if (diff === 1) {
        const n = randInt(3, 12);
        return { expr: `${n}² = ?`, ans: n * n, fmt: (v) => `${v}`, pool: makeNumericDistractors(n * n, 3, [2, 4, n, 10]) };
      }
      if (diff === 2) {
        const n = pick([4, 5, 6, 7, 8, 9, 10, 11, 12]);
        return { expr: `√${n * n} = ?`, ans: n, fmt: (v) => `${v}`, pool: makeNumericDistractors(n, 3, [1, 2, 3]) };
      }
      const x = randInt(-5, 6);
      const ans = x * x + 2;
      return { expr: `f(x) = x² + 2 → f(${x}) = ?`, ans, fmt: (v) => `${v}`, pool: makeNumericDistractors(ans, 3, [1, 2, 4]) };
    },

    getComplement(grade, diff) {
      if (diff === 1) {
        const target = pick([10, 20, 50, 100]);
        const a = target === 10 ? randInt(1, 9) : target === 20 ? randInt(3, 17) : target === 50 ? randInt(12, 38) : randInt(15, 85);
        const ans = target - a;
        return { prompt: `COMPLÈTE À ${target} !`, expr: `${a} + ? = ${target}`, ans, fmt: (v) => `${v}`, pool: makeNumericDistractors(ans, 3, [1, 2, 5, 10]) };
      }
      if (diff === 2) {
        const target = pick([100, 1000]);
        const a = target === 100 ? randInt(14, 86) : pick([250, 350, 450, 650, 750, 850]);
        const ans = target - a;
        return { prompt: `COMPLÈTE À ${target} !`, expr: `${a} + ? = ${target}`, ans, fmt: (v) => `${v}`, pool: makeNumericDistractors(ans, 3, target === 100 ? [1, 5, 10] : [50, 100, 150]) };
      }
      if (grade === '6') {
        const a = randInt(1, 9) / 10;
        const ans = Number((1 - a).toFixed(1));
        return { prompt: `COMPLÈTE À 1 !`, expr: `${fmtDec(a)} + ? = 1`, ans, fmt: (v) => fmtDec(v), pool: makeNumericDistractors(ans, 3, [0.1, 0.2, 0.3]) };
      }
      const a = randInt(1, 12) * (alea() < 0.5 ? -1 : 1);
      const ans = -a;
      return { prompt: `COMPLÈTE À 0 !`, expr: `${a} + (?) = 0`, ans, fmt: (v) => `${v}`, pool: makeNumericDistractors(ans, 3, [1, 2, Math.abs(a) * 2 || 4]) };
    },

    getDoubleHalf(grade, diff) {
      const isDouble = alea() < 0.55;
      if (diff === 1) {
        if (isDouble) {
          const n = randInt(6, 25);
          return { prompt: `LE DOUBLE DE ${n} !`, expr: `2 × ${n}`, ans: n * 2, fmt: (v) => `${v}`, pool: makeNumericDistractors(n * 2, 3, [2, 4, 10]) };
        }
        const n = randInt(4, 24) * 2;
        return { prompt: `LA MOITIÉ DE ${n} !`, expr: `${n} ÷ 2`, ans: n / 2, fmt: (v) => `${v}`, pool: makeNumericDistractors(n / 2, 3, [1, 2, 5]) };
      }
      if (diff === 2) {
        if (isDouble) {
          const n = randInt(26, 75);
          return { prompt: `LE DOUBLE DE ${n} !`, expr: `2 × ${n}`, ans: n * 2, fmt: (v) => `${v}`, pool: makeNumericDistractors(n * 2, 3, [2, 4, 10]) };
        }
        const n = randInt(25, 65) * 2;
        return { prompt: `LA MOITIÉ DE ${n} !`, expr: `${n} ÷ 2`, ans: n / 2, fmt: (v) => `${v}`, pool: makeNumericDistractors(n / 2, 3, [1, 2, 5]) };
      }
      const n = randInt(12, 32);
      return { prompt: `LE TRIPLE DE ${n} !`, expr: `3 × ${n}`, ans: n * 3, fmt: (v) => `${v}`, pool: makeNumericDistractors(n * 3, 3, [3, 6, 10]) };
    },

    getTrueFalse(grade, diff) {
      if (grade === '6') {
        if (diff === 1) {
          const a = randInt(4, 9), b = randInt(4, 9), real = a * b;
          const isTrue = alea() < 0.5;
          const shown = isTrue ? real : real + pick([-4, -2, 2, 4, 6]);
          return { statement: `${a} × ${b} = ${shown}`, isTrue };
        }
        const a = randInt(2, 6), b = randInt(3, 7), c = randInt(2, 5);
        const real = a + b * c;
        const isTrue = alea() < 0.5;
        const shown = isTrue ? real : (a + b) * c;
        return { statement: `${a} + ${b} × ${c} = ${shown}`, isTrue };
      }
      if (grade === '5') {
        const a = randInt(-8, -2), b = randInt(-7, 6), real = a + b;
        const isTrue = alea() < 0.5;
        const shown = isTrue ? real : real + pick([-3, -2, 2, 4]);
        return { statement: `${a} + ${relatifEnPar(b)} = ${shown}`, isTrue };
      }
      if (grade === '4') {
        if (diff <= 2) {
          const a = randInt(-7, -2), b = randInt(-6, -2), real = a * b;
          const isTrue = alea() < 0.5;
          const shown = isTrue ? real : -real;
          return { statement: `(${a}) × (${b}) = ${shown}`, isTrue };
        }
        const n = randInt(2, 5);
        const isTrue = alea() < 0.5;
        const shown = isTrue ? Math.pow(n, 3) : n * 3;
        return { statement: `${n}³ = ${shown}`, isTrue };
      }
      const a = randInt(2, 6);
      const isTrue = alea() < 0.5;
      const shown = isTrue ? `x² + ${2 * a}x + ${a * a}` : `x² + ${a * a}`;
      return { statement: `(x + ${a})² = ${shown}`, isTrue };
    },

    getPriority(grade, diff) {
      if (diff === 1) {
        const a = randInt(2, 8), b = randInt(2, 6), c = randInt(2, 6);
        const ans = a + b * c;
        return { expr: `${a} + ${b} × ${c} = ?`, ans, fmt: (v) => `${v}`, pool: avecLaReponse(ans, [(a + b) * c, ans + 2, ans - 2, a * b + c]) };
      }
      if (diff === 2) {
        const a = randInt(2, 5), b = randInt(3, 8), c = randInt(2, 6);
        const ans = a * (b + c);
        return { expr: `${a} × (${b} + ${c}) = ?`, ans, fmt: (v) => `${v}`, pool: avecLaReponse(ans, [a * b + c, ans + a, ans - a, b + c]) };
      }
      const a = randInt(12, 25), b = randInt(2, 4), c = randInt(2, 5);
      const ans = a - b * c;
      return { expr: `${a} − ${b} × ${c} = ?`, ans, fmt: (v) => `${v}`, pool: avecLaReponse(ans, [(a - b) * c, ans + 4, ans - 3, a + b * c]) };
    },

    getProportionality(grade, diff) {
      if (diff === 1) {
        const k = randInt(2, 5);
        const x1 = randInt(2, 6);
        const x2 = x1 * pick([2, 3]);
        const y1 = x1 * k;
        const ans = x2 * k;
        return { prompt: 'TABLEAU DE PROPORTIONNALITÉ :', expr: `${x1} cahiers → ${y1} €  |  ${x2} cahiers → ? €`, ans, fmt: (v) => `${v} €`, pool: makeNumericDistractors(ans, 3, [2, 3, k, 5]) };
      }
      if (diff === 2) {
        const pct = pick([10, 20, 25, 50]);
        const base = pick([20, 40, 60, 80, 100, 120]);
        const ans = (base * pct) / 100;
        return { prompt: 'POURCENTAGE ÉCLAIR !', expr: `${pct} % de ${base} = ?`, ans, fmt: (v) => `${v}`, pool: makeNumericDistractors(ans, 3, [2, 5, 10]) };
      }
      const v = pick([60, 80, 90, 100]);
      const t = pick([1.5, 2, 2.5, 3]);
      const ans = v * t;
      return { prompt: 'VITESSE CONSTANTE :', expr: `${v} km/h pendant ${fmtDec(t)} h → ? km`, ans, fmt: (v) => `${v} km`, pool: makeNumericDistractors(ans, 3, [10, 20, 30]) };
    },

    getEquation(grade, diff) {
      if (grade === '6' || diff === 1) {
        const x = randInt(4, 18);
        const a = randInt(5, 22);
        return { prompt: 'TROUVE LE NOMBRE MANQUANT :', expr: `? + ${a} = ${x + a}`, ans: x, fmt: (v) => `${v}`, pool: makeNumericDistractors(x, 3, [1, 2, 5]) };
      }
      if (diff === 2) {
        const a = randInt(3, 9), x = randInt(3, 11);
        return { prompt: 'RÉSOUS L’ÉQUATION :', expr: `${a}x = ${a * x}   →   x = ?`, ans: x, fmt: (v) => `${v}`, pool: makeNumericDistractors(x, 3, [1, 2, 3]) };
      }
      const a = randInt(2, 5), x = randInt(2, 8), b = randInt(3, 12);
      return { prompt: 'RÉSOUS L’ÉQUATION :', expr: `${a}x + ${b} = ${a * x + b}   →   x = ?`, ans: x, fmt: (v) => `${v}`, pool: makeNumericDistractors(x, 3, [1, 2, 3]) };
    },

    getComparisonSet(grade, diff) {
      const items = [];
      if (grade === '6') {
        const base = randInt(3, 15);
        const decimals = shuffle([0.09, 0.2, 0.45, 0.7, 0.85, 0.92]).slice(0, 4);
        decimals.forEach((d) => items.push({ label: fmtDec(base + d), val: base + d }));
      } else if (grade === '5') {
        const vals = shuffle([-12, -8, -4.5, -2, -0.5, 1.5, 4, 7]).slice(0, 4);
        vals.forEach((v) => items.push({ label: fmtDec(v), val: v }));
      } else if (grade === '4') {
        const cands = [
          { label: '-3²', val: -9 }, { label: '(-2)³', val: -8 }, { label: '(-3)²', val: 9 },
          { label: '2⁴', val: 16 }, { label: '-5', val: -5 }, { label: '10²', val: 100 }
        ];
        items.push(...valeursDistinctes(shuffle(cands)).slice(0, 4));
      } else {
        const cands = [
          { label: '√25', val: 5 }, { label: '√64', val: 8 }, { label: '2³', val: 8 },
          { label: '√16', val: 4 }, { label: '3²', val: 9 }, { label: '√49', val: 7 }
        ];
        items.push(...valeursDistinctes(shuffle(cands)).slice(0, 4));
      }
      return items;
    },

    getIntruder(grade) {
      const banks = {
        '6': [
          { prompt: "CHASSE L'INTRUS (pas un multiple de 4) !", good: ['12', '20', '28', '36', '16'], bad: ['14', '18', '22', '30'] },
          { prompt: "CHASSE L'INTRUS (pas égal à 0,5) !", good: ['1/2', '5/10', '50%', '0,50'], bad: ['1/5', '0,05', '2/5'] },
          { prompt: "CHASSE L'INTRUS (pas un nombre pair) !", good: ['14', '28', '42', '60'], bad: ['21', '35', '49'] }
        ],
        '5': [
          { prompt: "CHASSE L'INTRUS (pas un nombre premier) !", good: ['2', '3', '5', '7', '11', '13'], bad: ['9', '15', '21', '1'] },
          { prompt: "CHASSE L'INTRUS (pas égal à -4) !", good: ['-2 - 2', '-10 + 6', '3 - 7', '-4 × 1'], bad: ['-2 + 2', '-6 - 2', '4 - 0'] }
        ],
        '4': [
          { prompt: "CHASSE L'INTRUS (pas égal à 16) !", good: ['2⁴', '(-4)²', '4²', '32 ÷ 2'], bad: ['-4²', '2³', '8²'] },
          { prompt: "CHASSE L'INTRUS (résultat négatif) !", good: ['(-3)×(-4)', '(-2)²', '(-10)÷(-2)'], bad: ['(-3)×4', '-5²', '(-2)³'] }
        ],
        '3': [
          { prompt: "CHASSE L'INTRUS (pas égal à 6) !", good: ['√36', '2x pour x=3', '18 ÷ 3', '√9 × 2'], bad: ['√12', '3²', '√6'] },
          { prompt: "CHASSE L'INTRUS (fonction non linéaire) !", good: ['f(x)=3x', 'g(x)=-2x', 'h(x)=0,5x'], bad: ['k(x)=2x+1', 'm(x)=x²'] }
        ]
      };
      const entry = pick(banks[grade]);
      const goods = shuffle(entry.good).slice(0, 3).map((t) => ({ label: t, isIntruder: false }));
      const bad = { label: pick(entry.bad), isIntruder: true };
      return { prompt: entry.prompt, items: shuffle([...goods, bad]) };
    },

    getPairs(grade) {
      const banks = {
        '6': [
          [{ l: '1/2', r: '0,5' }, { l: '1/4', r: '0,25' }, { l: '3/4', r: '0,75' }],
          [{ l: '7 × 8', r: '56' }, { l: '6 × 9', r: '54' }, { l: '8 × 9', r: '72' }],
          [{ l: '50 %', r: 'La moitié' }, { l: '25 %', r: 'Le quart' }, { l: '10 %', r: 'Le dixième' }]
        ],
        '5': [
          [{ l: '-5 + 8', r: '3' }, { l: '-4 - 5', r: '-9' }, { l: '6 - 10', r: '-4' }],
          [{ l: '3/5', r: '60 %' }, { l: '1/5', r: '20 %' }, { l: '4/5', r: '80 %' }]
        ],
        '4': [
          [{ l: '(-3) × (-4)', r: '12' }, { l: '(-3) × 4', r: '-12' }, { l: '(-2)³', r: '-8' }],
          [{ l: '10³', r: '1 000' }, { l: '10⁻²', r: '0,01' }, { l: '2⁵', r: '32' }]
        ],
        '3': [
          [{ l: '√49', r: '7' }, { l: '√81', r: '9' }, { l: '√144', r: '12' }],
          [{ l: '(x+2)²', r: 'x²+4x+4' }, { l: '(x-2)²', r: 'x²-4x+4' }, { l: '(x-2)(x+2)', r: 'x²-4' }]
        ]
      };
      return pick(banks[grade]);
    }
  };

  /* ==========================================================================
     4. BANQUE GÉOMÉTRIE VECTORIELLE SVG (FIGURES & SOLIDES AGRANDIS + CODAGES)
     ========================================================================== */
  const GeoBankBrute = {
    getAngleNature(grade, diff) {
      if (diff === 3 && grade !== '6') {
        const items = [
          {
            prompt: 'Deux angles dont la somme vaut 90° sont…',
            svg: `<svg viewBox="0 0 240 155" width="320" height="206">
              <line x1="45" y1="125" x2="205" y2="125" stroke="#00f5ff" stroke-width="4" stroke-linecap="round"/>
              <line x1="45" y1="125" x2="45" y2="25" stroke="#00f5ff" stroke-width="4" stroke-linecap="round"/>
              <line x1="45" y1="125" x2="175" y2="42" stroke="#ffe600" stroke-width="3.5" stroke-linecap="round"/>
              <rect x="45" y="103" width="22" height="22" fill="rgba(0,255,136,0.2)" stroke="#00ff88" stroke-width="3"/>
              <text x="108" y="110" fill="#ffe600" font-size="18" font-weight="bold">a</text>
              <text x="72" y="72" fill="#ff2a85" font-size="18" font-weight="bold">b</text>
            </svg>`,
            ans: 'Complémentaires',
            options: ['Complémentaires', 'Supplémentaires', 'Opposés', 'Obtus']
          },
          {
            prompt: 'Deux angles dont la somme vaut 180° sont…',
            svg: `<svg viewBox="0 0 260 145" width="330" height="184">
              <line x1="20" y1="112" x2="240" y2="112" stroke="#00f5ff" stroke-width="4" stroke-linecap="round"/>
              <line x1="130" y1="112" x2="195" y2="35" stroke="#ffe600" stroke-width="3.5" stroke-linecap="round"/>
              <path d="M 96 112 A 34 34 0 0 1 153 86" fill="none" stroke="#ff2a85" stroke-width="3.5"/>
              <text x="82" y="84" fill="#ff2a85" font-size="18" font-weight="bold">a</text>
              <text x="168" y="95" fill="#00ff88" font-size="18" font-weight="bold">b</text>
            </svg>`,
            ans: 'Supplémentaires',
            options: ['Supplémentaires', 'Complémentaires', 'Droits', 'Aigus']
          }
        ];
        return pick(items);
      }

      const pool = [
        {
          prompt: 'Quelle est la nature de cet angle ?',
          svg: `<svg viewBox="0 0 240 150" width="320" height="200">
            <line x1="40" y1="118" x2="210" y2="118" stroke="#00f5ff" stroke-width="4.5" stroke-linecap="round"/>
            <line x1="40" y1="118" x2="165" y2="35" stroke="#00f5ff" stroke-width="4.5" stroke-linecap="round"/>
            <path d="M 92 118 A 52 52 0 0 0 83 89" fill="rgba(255,230,0,0.32)" stroke="#ffe600" stroke-width="3.5"/>
            <text x="108" y="98" fill="#ffe600" font-size="18" font-weight="bold">32°</text>
          </svg>`,
          ans: 'Aigu',
          options: ['Aigu', 'Droit', 'Obtus', 'Plat']
        },
        {
          prompt: 'Quelle est la nature de cet angle ?',
          svg: `<svg viewBox="0 0 240 150" width="320" height="200">
            <line x1="58" y1="120" x2="205" y2="120" stroke="#00f5ff" stroke-width="4.5" stroke-linecap="round"/>
            <line x1="58" y1="120" x2="58" y2="24" stroke="#00f5ff" stroke-width="4.5" stroke-linecap="round"/>
            <rect x="58" y="94" width="26" height="26" fill="rgba(0,255,136,0.32)" stroke="#00ff88" stroke-width="3.5"/>
          </svg>`,
          ans: 'Droit',
          options: ['Droit', 'Aigu', 'Obtus', 'Plat']
        },
        {
          prompt: 'Quelle est la nature de cet angle ?',
          svg: `<svg viewBox="0 0 240 150" width="320" height="200">
            <line x1="102" y1="118" x2="215" y2="118" stroke="#00f5ff" stroke-width="4.5" stroke-linecap="round"/>
            <line x1="102" y1="118" x2="28" y2="38" stroke="#00f5ff" stroke-width="4.5" stroke-linecap="round"/>
            <path d="M 148 118 A 46 46 0 0 0 70 84" fill="rgba(255,42,133,0.32)" stroke="#ff2a85" stroke-width="3.5"/>
            <text x="115" y="66" fill="#ff2a85" font-size="18" font-weight="bold">135°</text>
          </svg>`,
          ans: 'Obtus',
          options: ['Obtus', 'Aigu', 'Droit', 'Plat']
        },
        {
          prompt: 'Quelle est la nature de cet angle ?',
          svg: `<svg viewBox="0 0 250 135" width="330" height="178">
            <line x1="22" y1="95" x2="228" y2="95" stroke="#00f5ff" stroke-width="4.5" stroke-linecap="round"/>
            <circle cx="125" cy="95" r="6" fill="#ffe600"/>
            <path d="M 85 95 A 40 40 0 0 1 165 95" fill="rgba(0,245,255,0.28)" stroke="#ffe600" stroke-width="3.5"/>
            <text x="106" y="44" fill="#ffe600" font-size="18" font-weight="bold">180°</text>
          </svg>`,
          ans: 'Plat',
          options: ['Plat', 'Droit', 'Obtus', 'Aigu']
        }
      ];
      return pick(pool);
    },

    getSymmetryAxes(diff) {
      const easy = [
        {
          prompt: "Combien d'axes de symétrie a ce CARRÉ ?",
          svg: `<svg viewBox="0 0 200 170" width="280" height="238">
            <rect x="45" y="25" width="110" height="110" fill="rgba(0,245,255,0.2)" stroke="#00f5ff" stroke-width="3.5"/>
            <rect x="45" y="25" width="14" height="14" fill="none" stroke="#00ff88" stroke-width="2.5"/>
            <rect x="141" y="25" width="14" height="14" fill="none" stroke="#00ff88" stroke-width="2.5"/>
            <rect x="45" y="121" width="14" height="14" fill="none" stroke="#00ff88" stroke-width="2.5"/>
            <rect x="141" y="121" width="14" height="14" fill="none" stroke="#00ff88" stroke-width="2.5"/>
            <line x1="94" y1="19" x2="106" y2="31" stroke="#ffe600" stroke-width="3"/>
            <line x1="94" y1="129" x2="106" y2="141" stroke="#ffe600" stroke-width="3"/>
            <line x1="39" y1="74" x2="51" y2="86" stroke="#ffe600" stroke-width="3"/>
            <line x1="149" y1="74" x2="161" y2="86" stroke="#ffe600" stroke-width="3"/>
          </svg>`,
          ans: '4', options: ['4', '2', '1', '8']
        },
        {
          prompt: "Combien d'axes de symétrie a ce RECTANGLE ?",
          svg: `<svg viewBox="0 0 230 155" width="310" height="208">
            <rect x="25" y="30" width="180" height="90" fill="rgba(255,42,133,0.2)" stroke="#ff2a85" stroke-width="3.5"/>
            <rect x="25" y="30" width="14" height="14" fill="none" stroke="#00ff88" stroke-width="2.5"/>
            <rect x="191" y="30" width="14" height="14" fill="none" stroke="#00ff88" stroke-width="2.5"/>
            <rect x="25" y="106" width="14" height="14" fill="none" stroke="#00ff88" stroke-width="2.5"/>
            <rect x="191" y="106" width="14" height="14" fill="none" stroke="#00ff88" stroke-width="2.5"/>
            <line x1="108" y1="24" x2="116" y2="36" stroke="#ffe600" stroke-width="2.5"/>
            <line x1="114" y1="24" x2="122" y2="36" stroke="#ffe600" stroke-width="2.5"/>
            <line x1="108" y1="114" x2="116" y2="126" stroke="#ffe600" stroke-width="2.5"/>
            <line x1="114" y1="114" x2="122" y2="126" stroke="#ffe600" stroke-width="2.5"/>
            <line x1="19" y1="71" x2="31" y2="79" stroke="#00f5ff" stroke-width="2.5"/>
            <line x1="199" y1="71" x2="211" y2="79" stroke="#00f5ff" stroke-width="2.5"/>
          </svg>`,
          ans: '2', options: ['2', '4', '1', '0']
        },
        {
          prompt: "Combien d'axes de symétrie a ce TRIANGLE ÉQUILATÉRAL ?",
          svg: `<svg viewBox="0 0 210 165" width="290" height="228">
            <polygon points="105,18 35,142 175,142" fill="rgba(255,230,0,0.22)" stroke="#ffe600" stroke-width="3.5"/>
            <line x1="63" y1="76" x2="77" y2="84" stroke="#00f5ff" stroke-width="3"/>
            <line x1="133" y1="84" x2="147" y2="76" stroke="#00f5ff" stroke-width="3"/>
            <line x1="105" y1="134" x2="105" y2="150" stroke="#00f5ff" stroke-width="3"/>
          </svg>`,
          ans: '3', options: ['3', '1', '2', '0']
        }
      ];
      const med = [
        {
          prompt: "Combien d'axes de symétrie a ce TRIANGLE ISOCÈLE ?",
          svg: `<svg viewBox="0 0 210 165" width="290" height="228">
            <polygon points="105,16 55,144 155,144" fill="rgba(0,255,136,0.22)" stroke="#00ff88" stroke-width="3.5"/>
            <line x1="73" y1="76" x2="87" y2="82" stroke="#ffe600" stroke-width="3"/>
            <line x1="123" y1="82" x2="137" y2="76" stroke="#ffe600" stroke-width="3"/>
          </svg>`,
          ans: '1', options: ['1', '3', '2', '0']
        },
        {
          prompt: "Combien d'axes de symétrie a ce LOSANGE ?",
          svg: `<svg viewBox="0 0 220 165" width="300" height="225">
            <polygon points="110,16 192,82 110,148 28,82" fill="rgba(184,77,255,0.24)" stroke="#b84dff" stroke-width="3.5"/>
            <line x1="64" y1="44" x2="74" y2="55" stroke="#ffe600" stroke-width="3"/>
            <line x1="146" y1="55" x2="156" y2="44" stroke="#ffe600" stroke-width="3"/>
            <line x1="64" y1="120" x2="74" y2="109" stroke="#ffe600" stroke-width="3"/>
            <line x1="146" y1="109" x2="156" y2="120" stroke="#ffe600" stroke-width="3"/>
          </svg>`,
          ans: '2', options: ['2', '4', '1', '0']
        },
        {
          prompt: "Combien d'axes de symétrie a ce CERCLE ?",
          svg: `<svg viewBox="0 0 200 165" width="280" height="230">
            <circle cx="100" cy="82" r="62" fill="rgba(0,245,255,0.2)" stroke="#00f5ff" stroke-width="3.5"/>
            <circle cx="100" cy="82" r="4.5" fill="#ffe600"/>
            <text x="108" y="86" fill="#ffe600" font-size="14" font-weight="bold">O</text>
          </svg>`,
          ans: 'Infini', options: ['Infini', '4', '2', '1']
        }
      ];
      const hard = [
        {
          prompt: "Combien d'axes de symétrie a cet HEXAGONE RÉGULIER ?",
          svg: `<svg viewBox="0 0 210 165" width="290" height="228">
            <polygon points="105,16 168,49 168,115 105,148 42,115 42,49" fill="rgba(255,136,0,0.24)" stroke="#ff8800" stroke-width="3.5"/>
            <line x1="70" y1="28" x2="77" y2="38" stroke="#00f5ff" stroke-width="2.5"/>
            <line x1="133" y1="38" x2="140" y2="28" stroke="#00f5ff" stroke-width="2.5"/>
            <line x1="162" y1="82" x2="174" y2="82" stroke="#00f5ff" stroke-width="2.5"/>
            <line x1="133" y1="126" x2="140" y2="136" stroke="#00f5ff" stroke-width="2.5"/>
            <line x1="70" y1="136" x2="77" y2="126" stroke="#00f5ff" stroke-width="2.5"/>
            <line x1="36" y1="82" x2="48" y2="82" stroke="#00f5ff" stroke-width="2.5"/>
          </svg>`,
          ans: '6', options: ['6', '3', '12', '2']
        },
        {
          prompt: "Combien d'axes de symétrie a ce PARALLÉLOGRAMME quelconque ?",
          svg: `<svg viewBox="0 0 240 155" width="320" height="206">
            <polygon points="62,30 212,30 178,125 28,125" fill="rgba(255,42,133,0.22)" stroke="#ff2a85" stroke-width="3.5"/>
            <line x1="132" y1="24" x2="140" y2="36" stroke="#ffe600" stroke-width="2.5"/>
            <line x1="138" y1="24" x2="146" y2="36" stroke="#ffe600" stroke-width="2.5"/>
            <line x1="98" y1="119" x2="106" y2="131" stroke="#ffe600" stroke-width="2.5"/>
            <line x1="104" y1="119" x2="112" y2="131" stroke="#ffe600" stroke-width="2.5"/>
            <line x1="39" y1="74" x2="51" y2="80" stroke="#00f5ff" stroke-width="2.5"/>
            <line x1="189" y1="74" x2="201" y2="80" stroke="#00f5ff" stroke-width="2.5"/>
          </svg>`,
          ans: '0', options: ['0', '2', '1', '4']
        }
      ];
      if (diff === 1) return pick(easy);
      if (diff === 2) return pick(med);
      return pick(hard);
    },

    getPerimeter(grade, diff) {
      if (diff === 1) {
        const c = randInt(5, 12);
        return {
          prompt: `Calcule le PÉRIMÈTRE de ce carré (côté = ${c} cm) :`,
          svg: `<svg viewBox="0 0 220 160" width="300" height="218">
            <rect x="48" y="24" width="108" height="108" fill="rgba(0,245,255,0.22)" stroke="#00f5ff" stroke-width="3.5"/>
            <rect x="48" y="24" width="14" height="14" fill="none" stroke="#00ff88" stroke-width="2.5"/>
            <rect x="142" y="24" width="14" height="14" fill="none" stroke="#00ff88" stroke-width="2.5"/>
            <rect x="48" y="118" width="14" height="14" fill="none" stroke="#00ff88" stroke-width="2.5"/>
            <rect x="142" y="118" width="14" height="14" fill="none" stroke="#00ff88" stroke-width="2.5"/>
            <line x1="96" y1="18" x2="108" y2="30" stroke="#ff2a85" stroke-width="3"/>
            <line x1="96" y1="126" x2="108" y2="138" stroke="#ff2a85" stroke-width="3"/>
            <line x1="42" y1="72" x2="54" y2="84" stroke="#ff2a85" stroke-width="3"/>
            <line x1="150" y1="72" x2="162" y2="84" stroke="#ff2a85" stroke-width="3"/>
            <text x="168" y="84" fill="#ffe600" font-size="18" font-weight="bold">${c} cm</text>
          </svg>`,
          ans: `${c * 4} cm`,
          options: shuffle([`${c * 4} cm`, `${c * c} cm`, `${c * 2} cm`, `${c + 4} cm`])
        };
      }
      if (diff === 2) {
        const L = randInt(6, 12), l = randInt(3, 5), P = 2 * (L + l);
        return {
          prompt: `Calcule le PÉRIMÈTRE de ce rectangle :`,
          svg: `<svg viewBox="0 0 250 160" width="320" height="205">
            <rect x="28" y="38" width="165" height="86" fill="rgba(255,42,133,0.22)" stroke="#ff2a85" stroke-width="3.5"/>
            <rect x="28" y="38" width="14" height="14" fill="none" stroke="#00ff88" stroke-width="2.5"/>
            <rect x="179" y="38" width="14" height="14" fill="none" stroke="#00ff88" stroke-width="2.5"/>
            <rect x="28" y="110" width="14" height="14" fill="none" stroke="#00ff88" stroke-width="2.5"/>
            <rect x="179" y="110" width="14" height="14" fill="none" stroke="#00ff88" stroke-width="2.5"/>
            <text x="110" y="26" text-anchor="middle" fill="#ffe600" font-size="18" font-weight="bold">${L} cm</text>
            <text x="200" y="86" fill="#00f5ff" font-size="18" font-weight="bold">${l} cm</text>
          </svg>`,
          ans: `${P} cm`,
          options: shuffle([`${P} cm`, `${L + l} cm`, `${L * l} cm`, `${P + 4} cm`])
        };
      }
      const r = randInt(3, 8);
      return {
        prompt: `Périmètre exact du cercle de rayon R = ${r} cm :`,
        svg: `<svg viewBox="0 0 210 160" width="290" height="220">
          <circle cx="105" cy="80" r="60" fill="rgba(0,255,136,0.18)" stroke="#00ff88" stroke-width="3.5"/>
          <line x1="105" y1="80" x2="165" y2="80" stroke="#ffe600" stroke-width="3.5"/>
          <circle cx="105" cy="80" r="4.5" fill="#ffe600"/>
          <text x="135" y="70" text-anchor="middle" fill="#ffe600" font-size="17" font-weight="bold">${r} cm</text>
        </svg>`,
        ans: `${2 * r}π cm`,
        options: shuffle([`${2 * r}π cm`, `${r}π cm`, `${r * r}π cm`, `${2 * r} cm`])
      };
    },

    getArea(grade, diff) {
      if (diff === 1) {
        const L = randInt(5, 11), l = randInt(3, 6);
        return {
          prompt: `Calcule l'AIRE de ce rectangle :`,
          svg: `<svg viewBox="0 0 250 160" width="320" height="205">
            <rect x="28" y="38" width="165" height="86" fill="rgba(0,255,136,0.24)" stroke="#00ff88" stroke-width="3.5"/>
            <rect x="28" y="38" width="14" height="14" fill="none" stroke="#00f5ff" stroke-width="2.5"/>
            <rect x="179" y="110" width="14" height="14" fill="none" stroke="#00f5ff" stroke-width="2.5"/>
            <text x="110" y="26" text-anchor="middle" fill="#ffe600" font-size="18" font-weight="bold">${L} cm</text>
            <text x="200" y="86" fill="#00f5ff" font-size="18" font-weight="bold">${l} cm</text>
          </svg>`,
          ans: `${L * l} cm²`,
          options: shuffle([`${L * l} cm²`, `${2 * (L + l)} cm²`, `${L + l} cm²`, `${L * l + 6} cm²`])
        };
      }
      if (diff === 2) {
        const b = pick([4, 6, 8, 10]), h = pick([3, 5, 7]), area = (b * h) / 2;
        return {
          prompt: `Calcule l'AIRE de ce triangle rectangle :`,
          svg: `<svg viewBox="0 0 230 160" width="310" height="215">
            <polygon points="48,126 196,126 48,30" fill="rgba(255,230,0,0.24)" stroke="#ffe600" stroke-width="3.5"/>
            <rect x="48" y="108" width="18" height="18" fill="none" stroke="#00f5ff" stroke-width="3"/>
            <text x="122" y="150" text-anchor="middle" fill="#ffe600" font-size="18" font-weight="bold">${b} cm</text>
            <text x="22" y="84" text-anchor="middle" fill="#00f5ff" font-size="18" font-weight="bold">${h}</text>
          </svg>`,
          ans: `${area} cm²`,
          options: shuffle([`${area} cm²`, `${b * h} cm²`, `${b + h} cm²`, `${area + 4} cm²`])
        };
      }
      if (grade === '6') return GeoBankBrute.getArea(grade, 2);
      const r = randInt(3, 6);
      return {
        prompt: `Aire exacte du disque de rayon R = ${r} cm :`,
        svg: `<svg viewBox="0 0 210 160" width="290" height="220">
          <circle cx="105" cy="80" r="60" fill="rgba(184,77,255,0.3)" stroke="#b84dff" stroke-width="3.5"/>
          <line x1="105" y1="80" x2="165" y2="80" stroke="#ffe600" stroke-width="3.5"/>
          <circle cx="105" cy="80" r="4.5" fill="#ffe600"/>
          <text x="135" y="70" text-anchor="middle" fill="#ffe600" font-size="17" font-weight="bold">${r} cm</text>
        </svg>`,
        ans: `${r * r}π cm²`,
        options: shuffle([`${r * r}π cm²`, `${2 * r}π cm²`, `${r}π cm²`, `${r * r} cm²`])
      };
    },

    getMissingAngle(grade, diff) {
      if (diff === 1 || grade === '6') {
        const a = pick([30, 35, 40, 50, 55, 65]), b = 90 - a;
        return {
          prompt: `L'angle total est DROIT (90°). Trouve l'angle ? :`,
          svg: `<svg viewBox="0 0 240 160" width="320" height="213">
            <line x1="50" y1="130" x2="210" y2="130" stroke="#00f5ff" stroke-width="4"/>
            <line x1="50" y1="130" x2="50" y2="22" stroke="#00f5ff" stroke-width="4"/>
            <line x1="50" y1="130" x2="188" y2="44" stroke="#ffe600" stroke-width="3.5"/>
            <rect x="50" y="108" width="22" height="22" fill="none" stroke="#00ff88" stroke-width="3"/>
            <text x="118" y="114" fill="#ffe600" font-size="18" font-weight="bold">${a}°</text>
            <text x="74" y="70" fill="#ff2a85" font-size="21" font-weight="bold">?</text>
          </svg>`,
          ans: `${b}°`,
          options: shuffle([`${b}°`, `${180 - a}°`, `${b + 10}°`, `${Math.abs(b - 10)}°`])
        };
      }
      const a = pick([45, 50, 60, 70]), b = pick([55, 65, 75, 80]), c = 180 - a - b;
      return {
        prompt: `Dans ce triangle, calcule l'angle manquant ? :`,
        svg: `<svg viewBox="0 0 260 165" width="330" height="210">
          <polygon points="130,20 28,142 232,142" fill="rgba(0,245,255,0.18)" stroke="#00f5ff" stroke-width="3.5"/>
          <text x="130" y="62" text-anchor="middle" fill="#ff2a85" font-size="21" font-weight="bold">?</text>
          <text x="66" y="130" fill="#ffe600" font-size="17" font-weight="bold">${a}°</text>
          <text x="168" y="130" fill="#00ff88" font-size="17" font-weight="bold">${b}°</text>
        </svg>`,
        ans: `${c}°`,
        options: shuffle([`${c}°`, `${90 - a}°`, `${c + 15}°`, `${180 - a}°`])
      };
    },

    getCodedFigure(diff) {
      const items = [
        {
          prompt: "Codage : 4 côtés égaux. Son nom LE PLUS PRÉCIS ?",
          svg: `<svg viewBox="0 0 230 165" width="310" height="222">
            <polygon points="115,16 202,82 115,148 28,82" fill="rgba(255,230,0,0.22)" stroke="#ffe600" stroke-width="3.5"/>
            <line x1="66" y1="43" x2="77" y2="55" stroke="#00f5ff" stroke-width="3"/>
            <line x1="153" y1="55" x2="164" y2="43" stroke="#00f5ff" stroke-width="3"/>
            <line x1="66" y1="121" x2="77" y2="109" stroke="#00f5ff" stroke-width="3"/>
            <line x1="153" y1="109" x2="164" y2="121" stroke="#00f5ff" stroke-width="3"/>
          </svg>`,
          ans: 'Losange',
          options: ['Losange', 'Rectangle', 'Trapèze', 'Carré']
        },
        {
          prompt: "Codage : 4 angles droits. Son nom LE PLUS PRÉCIS ?",
          svg: `<svg viewBox="0 0 240 160" width="320" height="213">
            <rect x="30" y="30" width="180" height="100" fill="rgba(0,245,255,0.22)" stroke="#00f5ff" stroke-width="3.5"/>
            <rect x="30" y="30" width="15" height="15" fill="none" stroke="#00ff88" stroke-width="2.5"/>
            <rect x="195" y="30" width="15" height="15" fill="none" stroke="#00ff88" stroke-width="2.5"/>
            <rect x="30" y="115" width="15" height="15" fill="none" stroke="#00ff88" stroke-width="2.5"/>
            <rect x="195" y="115" width="15" height="15" fill="none" stroke="#00ff88" stroke-width="2.5"/>
          </svg>`,
          ans: 'Rectangle',
          options: ['Rectangle', 'Losange', 'Trapèze', 'Parallélogramme']
        },
        {
          prompt: "4 côtés égaux et 4 angles droits : son nom LE PLUS PRÉCIS ?",
          svg: `<svg viewBox="0 0 210 165" width="290" height="228">
            <rect x="45" y="22" width="120" height="120" fill="rgba(0,255,136,0.22)" stroke="#00ff88" stroke-width="3.5"/>
            <rect x="45" y="22" width="15" height="15" fill="none" stroke="#ffe600" stroke-width="2.5"/>
            <rect x="150" y="22" width="15" height="15" fill="none" stroke="#ffe600" stroke-width="2.5"/>
            <rect x="45" y="127" width="15" height="15" fill="none" stroke="#ffe600" stroke-width="2.5"/>
            <rect x="150" y="127" width="15" height="15" fill="none" stroke="#ffe600" stroke-width="2.5"/>
            <line x1="99" y1="16" x2="111" y2="28" stroke="#ff2a85" stroke-width="3"/>
            <line x1="99" y1="136" x2="111" y2="148" stroke="#ff2a85" stroke-width="3"/>
            <line x1="39" y1="76" x2="51" y2="88" stroke="#ff2a85" stroke-width="3"/>
            <line x1="159" y1="76" x2="171" y2="88" stroke="#ff2a85" stroke-width="3"/>
          </svg>`,
          ans: 'Carré',
          options: ['Carré', 'Losange', 'Rectangle', 'Trapèze']
        },
        {
          prompt: "Côtés opposés égaux 2 à 2, côtés voisins différents, aucun angle droit :",
          svg: `<svg viewBox="0 0 240 160" width="320" height="213">
            <polygon points="62,28 212,28 178,132 28,132" fill="rgba(184,77,255,0.24)" stroke="#b84dff" stroke-width="3.5"/>
            <line x1="132" y1="22" x2="140" y2="34" stroke="#ffe600" stroke-width="2.5"/>
            <line x1="138" y1="22" x2="146" y2="34" stroke="#ffe600" stroke-width="2.5"/>
            <line x1="98" y1="126" x2="106" y2="138" stroke="#ffe600" stroke-width="2.5"/>
            <line x1="104" y1="126" x2="112" y2="138" stroke="#ffe600" stroke-width="2.5"/>
            <line x1="39" y1="76" x2="51" y2="82" stroke="#00f5ff" stroke-width="3"/>
            <line x1="189" y1="76" x2="201" y2="82" stroke="#00f5ff" stroke-width="3"/>
          </svg>`,
          ans: 'Parallélogramme',
          options: ['Parallélogramme', 'Rectangle', 'Losange', 'Carré']
        },
        {
          prompt: "Uniquement deux côtés opposés parallèles (bases) :",
          svg: `<svg viewBox="0 0 240 160" width="320" height="213">
            <polygon points="72,30 168,30 212,132 28,132" fill="rgba(255,136,0,0.24)" stroke="#ff8800" stroke-width="3.5"/>
            <polyline points="114,24 124,30 114,36" fill="none" stroke="#00ff88" stroke-width="3"/>
            <polyline points="114,126 124,132 114,138" fill="none" stroke="#00ff88" stroke-width="3"/>
          </svg>`,
          ans: 'Trapèze',
          options: ['Trapèze', 'Parallélogramme', 'Losange', 'Rectangle']
        }
      ];
      return pick(items);
    },

    getSolid3D(diff, grade = '3') {
      const solids = [
        {
          name: 'Cube', faces: '6', vertices: '8', edges: '12',
          svg: `<svg viewBox="0 0 210 175" width="290" height="240">
            <polygon points="48,50 128,50 162,24 82,24" fill="#00f5ff" fill-opacity="0.35" stroke="#00f5ff" stroke-width="3"/>
            <polygon points="48,50 128,50 128,136 48,136" fill="#00f5ff" fill-opacity="0.2" stroke="#00f5ff" stroke-width="3"/>
            <polygon points="128,50 162,24 162,110 128,136" fill="#00f5ff" fill-opacity="0.52" stroke="#00f5ff" stroke-width="3"/>
            <line x1="82" y1="24" x2="82" y2="110" stroke="#00f5ff" stroke-width="2" stroke-dasharray="5,4"/>
            <line x1="82" y1="110" x2="48" y2="136" stroke="#00f5ff" stroke-width="2" stroke-dasharray="5,4"/>
            <line x1="82" y1="110" x2="162" y2="110" stroke="#00f5ff" stroke-width="2" stroke-dasharray="5,4"/>
          </svg>`
        },
        {
          name: 'Pyramide à base carrée', faces: '5', vertices: '5', edges: '8',
          svg: `<svg viewBox="0 0 210 175" width="290" height="240">
            <polygon points="36,128 124,146 174,114 86,100" fill="#ff2a85" fill-opacity="0.25" stroke="#ff2a85" stroke-width="2.5" stroke-dasharray="5,4"/>
            <polygon points="105,18 36,128 124,146" fill="#ff2a85" fill-opacity="0.36" stroke="#ff2a85" stroke-width="3"/>
            <polygon points="105,18 124,146 174,114" fill="#ff2a85" fill-opacity="0.56" stroke="#ff2a85" stroke-width="3"/>
            <line x1="105" y1="18" x2="86" y2="100" stroke="#ff2a85" stroke-width="2" stroke-dasharray="5,4"/>
          </svg>`
        },
        {
          name: 'Prisme triangulaire', faces: '5', vertices: '6', edges: '9',
          svg: `<svg viewBox="0 0 210 175" width="290" height="240">
            <polygon points="36,132 118,132 77,56" fill="#ffe600" fill-opacity="0.3" stroke="#ffe600" stroke-width="3"/>
            <polygon points="77,56 118,132 174,98 133,24" fill="#ffe600" fill-opacity="0.5" stroke="#ffe600" stroke-width="3"/>
            <line x1="36" y1="132" x2="94" y2="98" stroke="#ffe600" stroke-width="2" stroke-dasharray="5,4"/>
            <line x1="94" y1="98" x2="133" y2="24" stroke="#ffe600" stroke-width="2" stroke-dasharray="5,4"/>
            <line x1="94" y1="98" x2="174" y2="98" stroke="#ffe600" stroke-width="2" stroke-dasharray="5,4"/>
          </svg>`
        },
        {
          name: 'Tétraèdre', faces: '4', vertices: '4', edges: '6',
          svg: `<svg viewBox="0 0 210 175" width="290" height="240">
            <polygon points="105,18 38,132 126,146" fill="#00ff88" fill-opacity="0.32" stroke="#00ff88" stroke-width="3"/>
            <polygon points="105,18 126,146 172,110" fill="#00ff88" fill-opacity="0.54" stroke="#00ff88" stroke-width="3"/>
            <line x1="38" y1="132" x2="172" y2="110" stroke="#00ff88" stroke-width="2" stroke-dasharray="5,4"/>
          </svg>`
        }
      ];
      const s = pick(solids.filter((x) => solideAuProgramme(x.name, grade)));
      const qTypes = [
        { q: `COMBIEN DE FACES ? (${s.name})`, ans: s.faces, pool: ['4', '5', '6', '8', '9', '12'] },
        { q: `COMBIEN DE SOMMETS ? (${s.name})`, ans: s.vertices, pool: ['4', '5', '6', '8', '9', '12'] },
        { q: `COMBIEN D'ARÊTES ? (${s.name})`, ans: s.edges, pool: ['6', '8', '9', '10', '12', '15'] }
      ];
      const chosen = diff === 1 ? qTypes[0] : pick(qTypes);
      const wrongs = shuffle(chosen.pool.filter((x) => x !== chosen.ans)).slice(0, 3);
      return { prompt: chosen.q, svg: s.svg, ans: chosen.ans, options: shuffle([chosen.ans, ...wrongs]) };
    },

    getPythagorasOrConv(grade, diff) {
      if (grade === '6' || grade === '5' || diff === 1) {
        const items = [
          { prompt: 'Convertis en centimètres :', expr: '2,5 m = ? cm', ans: '250 cm', options: ['250 cm', '25 cm', '2 500 cm', '0,25 cm'] },
          { prompt: 'Convertis en mètres :', expr: '1,4 km = ? m', ans: '1 400 m', options: ['1 400 m', '140 m', '14 000 m', '14 m'] },
          { prompt: 'Convertis en millimètres :', expr: '7,2 cm = ? mm', ans: '72 mm', options: ['72 mm', '720 mm', '0,72 mm', '7,2 mm'] },
          { prompt: 'Convertis en grammes :', expr: '0,6 kg = ? g', ans: '600 g', options: ['600 g', '60 g', '6 000 g', '6 g'] }
        ];
        return pick(items);
      }
      const triples = [
        { a: 3, b: 4, c: 5 },
        { a: 6, b: 8, c: 10 },
        { a: 5, b: 12, c: 13 }
      ];
      const t = pick(triples);
      return {
        prompt: `Triangle rectangle : longueur de l'hypoténuse ?`,
        svg: `<svg viewBox="0 0 230 160" width="310" height="215">
          <polygon points="48,128 192,128 48,30" fill="rgba(0,245,255,0.22)" stroke="#00f5ff" stroke-width="3.5"/>
          <rect x="48" y="110" width="18" height="18" fill="none" stroke="#00ff88" stroke-width="3"/>
          <text x="120" y="150" text-anchor="middle" fill="#ffe600" font-size="18" font-weight="bold">${t.b}</text>
          <text x="26" y="84" text-anchor="middle" fill="#ffe600" font-size="18" font-weight="bold">${t.a}</text>
          <text x="135" y="72" fill="#ff2a85" font-size="22" font-weight="bold">?</text>
        </svg>`,
        ans: `${t.c}`,
        options: shuffle([`${t.c}`, `${t.a + t.b}`, `${t.a * t.a + t.b * t.b}`, `${t.c + 1}`])
      };
    },

    getCentralSymmetry(grade, diff) {
      if (grade === '6' || diff === 1) {
        const items = [
          {
            prompt: 'La symétrie AXIALE agit comme un…',
            svg: `<svg viewBox="0 0 220 150" width="300" height="205">
              <line x1="110" y1="15" x2="110" y2="135" stroke="#ff2a85" stroke-width="3.5" stroke-dasharray="6,4"/>
              <polygon points="45,45 85,75 45,105" fill="#00f5ff" fill-opacity="0.4" stroke="#00f5ff" stroke-width="3"/>
              <polygon points="175,45 135,75 175,105" fill="#ffe600" fill-opacity="0.4" stroke="#ffe600" stroke-width="3"/>
            </svg>`,
            ans: 'Pliage / Miroir',
            options: ['Pliage / Miroir', 'Demi-tour', 'Agrandissement', 'Glissement']
          }
        ];
        return pick(items);
      }
      const items = [
        {
          prompt: 'La symétrie CENTRALE de centre O correspond à un…',
          svg: `<svg viewBox="0 0 220 150" width="300" height="205">
            <circle cx="110" cy="75" r="6" fill="#ff2a85"/>
            <text x="118" y="70" fill="#ff2a85" font-size="16" font-weight="bold">O</text>
            <polygon points="45,35 80,35 60,65" fill="#00f5ff" fill-opacity="0.4" stroke="#00f5ff" stroke-width="3"/>
            <polygon points="175,115 140,115 160,85" fill="#ffe600" fill-opacity="0.4" stroke="#ffe600" stroke-width="3"/>
            <line x1="60" y1="45" x2="160" y2="105" stroke="#00ff88" stroke-width="2" stroke-dasharray="4,4"/>
          </svg>`,
          ans: 'Demi-tour (180°)',
          options: ['Demi-tour (180°)', 'Quart de tour (90°)', 'Pliage sur axe', 'Zoom ×2']
        },
        {
          prompt: 'Si A′ est le symétrique de A par rapport à O, alors O est le…',
          svg: `<svg viewBox="0 0 240 130" width="320" height="173">
            <line x1="35" y1="65" x2="205" y2="65" stroke="#00f5ff" stroke-width="3.5"/>
            <circle cx="35" cy="65" r="5" fill="#ffe600"/><text x="28" y="48" fill="#ffe600" font-size="16" font-weight="bold">A</text>
            <circle cx="120" cy="65" r="6" fill="#ff2a85"/><text x="114" y="48" fill="#ff2a85" font-size="16" font-weight="bold">O</text>
            <circle cx="205" cy="65" r="5" fill="#ffe600"/><text x="198" y="48" fill="#ffe600" font-size="16" font-weight="bold">A′</text>
            <line x1="74" y1="58" x2="82" y2="72" stroke="#00ff88" stroke-width="3"/>
            <line x1="158" y1="58" x2="166" y2="72" stroke="#00ff88" stroke-width="3"/>
          </svg>`,
          ans: 'Milieu de [AA′]',
          options: ['Milieu de [AA′]', 'Sommet', 'Rayon', 'Périmètre']
        }
      ];
      return pick(items);
    },

    getThalesScale(grade, diff) {
      if (grade === '6' || grade === '5' || diff === 1) {
        const k = pick([2, 3, 4]);
        const c = randInt(3, 7);
        return {
          prompt: `Agrandissement de rapport ×${k} : nouveau côté ?`,
          expr: `Côté initial = ${c} cm   →   × ${k}`,
          ans: `${c * k} cm`,
          options: shuffle([`${c * k} cm`, `${c + k} cm`, `${c * k + 2} cm`, `${c * 2 + 1} cm`])
        };
      }
      const k = pick([2, 3]);
      const ab = randInt(3, 6);
      return {
        prompt: `Configuration de Thalès (rapport ×${k}) : trouve A′B′ !`,
        svg: `<svg viewBox="0 0 240 160" width="320" height="213">
          <polygon points="30,130 210,130 210,25" fill="rgba(0,245,255,0.16)" stroke="#00f5ff" stroke-width="3"/>
          <line x1="115" y1="130" x2="115" y2="80" stroke="#ffe600" stroke-width="3.5"/>
          <text x="122" y="112" fill="#ffe600" font-size="16" font-weight="bold">${ab}</text>
          <text x="216" y="84" fill="#ff2a85" font-size="20" font-weight="bold">?</text>
        </svg>`,
        ans: `${ab * k}`,
        options: shuffle([`${ab * k}`, `${ab + k}`, `${ab * k + 2}`, `${ab + 1}`])
      };
    },

    getQuadrilateralProps(grade, diff) {
      const items = [
        {
          prompt: 'Un quadrilatère dont les diagonales sont PERPENDICULAIRES et de MÊME MILIEU est un…',
          svg: `<svg viewBox="0 0 230 165" width="310" height="222">
            <polygon points="115,16 202,82 115,148 28,82" fill="rgba(0,245,255,0.16)" stroke="#00f5ff" stroke-width="3"/>
            <line x1="115" y1="16" x2="115" y2="148" stroke="#ffe600" stroke-width="2.5" stroke-dasharray="5,3"/>
            <line x1="28" y1="82" x2="202" y2="82" stroke="#ffe600" stroke-width="2.5" stroke-dasharray="5,3"/>
            <rect x="115" y="68" width="14" height="14" fill="none" stroke="#00ff88" stroke-width="2.5"/>
          </svg>`,
          ans: 'Losange',
          options: ['Losange', 'Trapèze', 'Rectangle quelconque', 'Cerf-volant']
        },
        {
          prompt: 'Un quadrilatère dont les diagonales ont MÊME LONGUEUR et MÊME MILIEU est un…',
          svg: `<svg viewBox="0 0 240 160" width="320" height="213">
            <rect x="32" y="30" width="176" height="100" fill="rgba(255,42,133,0.16)" stroke="#ff2a85" stroke-width="3"/>
            <line x1="32" y1="30" x2="208" y2="130" stroke="#ffe600" stroke-width="2.5" stroke-dasharray="5,3"/>
            <line x1="208" y1="30" x2="32" y2="130" stroke="#ffe600" stroke-width="2.5" stroke-dasharray="5,3"/>
            <circle cx="120" cy="80" r="4" fill="#00ff88"/>
          </svg>`,
          ans: 'Rectangle',
          options: ['Rectangle', 'Losange quelconque', 'Trapèze', 'Triangle']
        },
        {
          prompt: 'Quel quadrilatère possède à la fois les propriétés du RECTANGLE et du LOSANGE ?',
          svg: `<svg viewBox="0 0 210 165" width="290" height="228">
            <rect x="45" y="22" width="120" height="120" fill="rgba(0,255,136,0.2)" stroke="#00ff88" stroke-width="3.5"/>
            <line x1="45" y1="22" x2="165" y2="142" stroke="#ffe600" stroke-width="2" stroke-dasharray="4,3"/>
            <line x1="165" y1="22" x2="45" y2="142" stroke="#ffe600" stroke-width="2" stroke-dasharray="4,3"/>
            <rect x="45" y="22" width="14" height="14" fill="none" stroke="#00f5ff" stroke-width="2.5"/>
          </svg>`,
          ans: 'Carré',
          options: ['Carré', 'Trapèze isocèle', 'Parallélogramme', 'Hexagone']
        },
        {
          prompt: 'Un parallélogramme qui possède UN angle droit est forcément un…',
          svg: `<svg viewBox="0 0 240 160" width="320" height="213">
            <rect x="32" y="30" width="176" height="100" fill="rgba(184,77,255,0.2)" stroke="#b84dff" stroke-width="3.5"/>
            <rect x="32" y="114" width="16" height="16" fill="none" stroke="#00ff88" stroke-width="3"/>
          </svg>`,
          ans: 'Rectangle',
          options: ['Rectangle', 'Losange', 'Trapèze', 'Pentagone']
        }
      ];
      return pick(items);
    }
  };

// ── CE QUE LE PORTAGE AJOUTE ─────────────────────────────────────────────────

/**
 * QUATRE NOMBRES DONT LA BONNE RÉPONSE, à coup sûr. Les leurres viennent de la
 * page (ce sont de vraies erreurs) ; s'ils se confondent, on complète.
 */
function avecLaReponse(ans, autres) {
    const vus = new Set([ans]);
    const leurres = [];
    for (const v of shuffle(autres)) {
        if (!vus.has(v) && leurres.length < 3) { vus.add(v); leurres.push(v); }
    }
    for (let k = 1; leurres.length < 3; k++) {
        for (const v of [ans + k, ans - k]) {
            if (!vus.has(v) && leurres.length < 3) { vus.add(v); leurres.push(v); }
        }
    }
    return shuffle([ans, ...leurres]);
}

/** Des objets `{ label, val }` dont aucune valeur ne se répète. */
function valeursDistinctes(items) {
    const vus = new Set();
    return items.filter((it) => (vus.has(it.val) ? false : (vus.add(it.val), true)));
}

/** Les solides de chaque classe : cube en 6e, prisme en 5e, pyramide en 4e. */
function solideAuProgramme(nom, grade) {
    const n = Number(grade) || 3;
    if (/Prisme/.test(nom)) return n <= 5;
    if (/Pyramide|Tétraèdre/.test(nom)) return n <= 4;
    return true;
}

/** « 12 cm » → { n: 12, suite: ' cm' } ; un texte sans nombre en tête → null. */
function nombreEnTete(t) {
    const m = String(t).match(/^([−-]?)(\d+(?:[,.]\d+)?)(.*)$/);
    if (!m) return null;
    const n = Number(m[2].replace(',', '.')) * (m[1] ? -1 : 1);
    return Number.isFinite(n) ? { n, suite: m[3], decimale: /[,.]/.test(m[2]) } : null;
}

/**
 * DES PROPOSITIONS SÛRES : distinctes, la bonne présente, quatre quand on peut
 * en fabriquer (une réponse qui commence par un nombre se décline), mélangées.
 */
function optionsSures(ans, options) {
    const out = [];
    for (const o of options) if (!out.includes(o)) out.push(o);
    if (!out.includes(ans)) out.splice(Math.min(out.length, 3), 1, ans);
    const base = nombreEnTete(ans);
    for (let k = 1; base && out.length < 4 && k < 30; k++) {
        for (const d of [k, -k]) {
            const v = base.n + d;
            if (v <= 0 && base.n > 0) continue;
            const t = `${base.decimale ? String(v).replace('.', ',') : v}${base.suite}`;
            if (out.length < 4 && !out.includes(t)) out.push(t);
        }
    }
    return shuffle(out.slice(0, 4).includes(ans) ? out.slice(0, 4) : [ans, ...out.filter(o => o !== ans).slice(0, 3)]);
}

/** Même chose pour une liste de NOMBRES, comparés par ce qui s'AFFICHE. */
function poolSur(ans, pool, fmt) {
    const montre = (v) => (fmt ? fmt(v) : String(v));
    const zero = (v) => (Object.is(v, -0) ? 0 : v);
    const out = [];
    const vus = new Set();
    for (const v of [ans, ...pool].map(zero)) {
        const t = montre(v);
        if (!vus.has(t) && out.length < 4) { vus.add(t); out.push(v); }
    }
    for (let k = 1; out.length < 4 && k < 40; k++) {
        for (const v of [ans + k, ans - k]) {
            const t = montre(v);
            if (!vus.has(t) && out.length < 4) { vus.add(t); out.push(v); }
        }
    }
    return shuffle(out);
}

function assainir(d) {
    if (!d || typeof d !== 'object' || Array.isArray(d)) return d;
    if (Array.isArray(d.options) && d.ans !== undefined) d.options = optionsSures(d.ans, d.options);
    if (Array.isArray(d.pool) && d.ans !== undefined) d.pool = poolSur(d.ans, d.pool, d.fmt);
    return d;
}

function envelopper(banque) {
    const out = {};
    for (const [nom, f] of Object.entries(banque)) {
        out[nom] = (...args) => assainir(f.apply(banque, args));
    }
    return out;
}

/** Les banques, telles que le jeu les appelle — chaque réponse assainie. */
export const MentalBank = envelopper(MentalBankBrute);
export const GeoBank = envelopper(GeoBankBrute);
export { makeNumericDistractors, fmtDec, randInt, pick, shuffle, MentalBankBrute, GeoBankBrute };

/**
 * LE VRAI SIGNE MOINS, dans ce que le jeu écrit à l'écran.
 *
 * `avecLeVraiMoins` (js/core/signeMoins.js) traite le moins qui précède un
 * nombre ; il reste celui des expressions de la page — « 3 - 7 », « x²-4x+4 »,
 * « -2 - 2 » —, qu'on reconnaît à ce qu'il est ENTOURÉ de calcul.
 */
export function vraiMoins(t) {
    return avecLeVraiMoins(String(t == null ? '' : t))
        .replace(/ - /g, ' − ')
        .replace(/([\dx²³)])-(?=[\dx(])/g, '$1−');
}

/** Les classes, dans l'ordre du menu de la page. */
export const NIVEAUX_MD = { 6: '6e', 5: '5e', 4: '4e', 3: '3e' };

/**
 * LES ÉPREUVES QUI ONT UN NIVEAU PLANCHER. Les autres s'adaptent toutes seules
 * à la classe (leur banque lit `grade`). Les propriétés des diagonales des
 * quadrilatères sont de 5e.
 */
export const EPREUVES_PAR_NIVEAU = {
    geo_quad_props: ['5', '4', '3']
};

/** Cette épreuve est-elle au programme de cette classe ? */
export function epreuvePourLeNiveau(id, niveau) {
    const n = EPREUVES_PAR_NIVEAU[id];
    return !n || n.includes(String(niveau));
}

/**
 * LA COMPÉTENCE DE CHAQUE ÉPREUVE, pour le bilan par compétence — jamais pour
 * le carnet (remarque 115 : « 4. Pas de carnet »). Ce sont des compétences du
 * dépôt (js/data/skills.js) : une manche gagnée y compte comme une réussite.
 */
export const COMPETENCE_DES_EPREUVES = {
    geo_angle_nature: 'geo.angles.relations',
    geo_symmetry: 'geo.transfo.axiale',
    geo_perimeter: 'mes.perimetre.rectangle',
    geo_area: 'mes.aire.rectangle',
    geo_missing_angle: 'geo.triangle.somme',
    geo_coded_fig: 'geo.codage.lire',
    geo_solid_3d: 'geo.espace.denombrer',
    geo_pyth_conv: 'geo.pythagore',
    geo_central_sym: 'geo.transfo.centrale',
    geo_thales_scale: 'mes.agrandissement',
    geo_quad_props: 'geo.quadrilateres.familles',
    geo_grid_point: 'geo.repere.coord',
    calc_flash: 'num.calc.recherche',
    calc_comp: 'num.complement',
    calc_double: 'num.calc.doublements',
    calc_tf: 'num.calc.recherche',
    calc_prio: 'num.prio',
    calc_prop: 'num.proportion.tableau',
    calc_eq: 'alg.equation.tester',
    calc_order: 'num.dec.compare',
    calc_biggest: 'num.dec.compare',
    calc_intruder: 'num.vocabulaire.multiples',
    calc_slice: 'num.dec.compare',
    calc_roulette_balance_pairs: 'num.vocabulaire.multiples'
};
