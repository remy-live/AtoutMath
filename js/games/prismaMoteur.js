/* GÉNÉRÉ PAR PORTAGE — voir l'en-tête de js/games/prisma.js, qui dit ce qui a
   changé par rapport à la page de Rémy et pourquoi. On relit et on retouche CE
   fichier ; le script de portage a servi une fois. */

/* three.js n'est pas importé : il est chargé à l'ouverture du jeu
   (chargerThree, dans prisma.js) puis posé ici. */
let THREE = null;
export function poserThree(t) { THREE = t; }

/* Le stockage du navigateur peut refuser (navigation privée, données
   bloquées) : le jeu ne doit pas en mourir, seulement oublier ses étoiles. */
const lireStockage = (cle) => { try { return localStorage.getItem(cle); } catch (e) { return null; } };
const ecrireStockage = (cle, v) => { try { localStorage.setItem(cle, v); } catch (e) { /* oublié */ } };

/* String.raw : les sélecteurs de Tailwind portent des barres obliques
   inverses (.sm\:text-base), qu'un gabarit ordinaire avalerait. */
export const STYLE_PRISMA = String.raw`
        * {
            box-sizing: border-box;
            user-select: none;
            -webkit-user-select: none;
            -webkit-tap-highlight-color: transparent;
        }
        .pr-app {
            position: relative;
            margin: 0;
            padding: 0;
            width: 100%;
            height: 100%;
            overflow: hidden;
            background: #070b19;
            font-family: 'Inter', 'Outfit', system-ui, sans-serif;
            color: #f8fafc;
        }
        #canvas-container {
            position: fixed;
            inset: 0;
            width: 100%;
            height: 100%;
            z-index: 0;
        }
        canvas {
            display: block;
            width: 100%;
            height: 100%;
            touch-action: none;
        }
        .font-title {
            font-family: 'Cinzel', serif;
        }
        .font-mono-num {
            font-family: 'JetBrains Mono', monospace;
        }
        .glass-panel {
            background: rgba(15, 23, 42, 0.82);
            backdrop-filter: blur(14px);
            -webkit-backdrop-filter: blur(14px);
            border: 1px solid rgba(148, 163, 184, 0.24);
            box-shadow: 0 18px 45px rgba(2, 6, 23, 0.58);
        }
        .glass-button {
            background: rgba(30, 41, 59, 0.88);
            border: 1px solid rgba(148, 163, 184, 0.28);
            transition: transform 0.14s ease, background-color 0.18s ease, border-color 0.18s ease;
        }
        @media (hover: hover) {
            .glass-button:hover { background: rgba(51, 65, 85, 0.94);
            border-color: rgba(125, 211, 252, 0.6); }
        }
        .glass-button:active {
            transform: scale(0.96);
        }
        .btn-gold {
            background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
            color: #0f172a;
            border: 1px solid #fde68a;
            box-shadow: 0 6px 20px rgba(245, 158, 11, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.45);
            transition: transform 0.14s ease, filter 0.18s ease;
        }
        @media (hover: hover) {
            .btn-gold:hover { transform: translateY(-1px);
            filter: brightness(1.06); }
        }
        .btn-gold:active {
            transform: translateY(1px) scale(0.98);
        }
        .btn-cyan {
            background: linear-gradient(135deg, #06b6d4 0%, #0284c7 100%);
            color: #ffffff;
            border: 1px solid #a5f3fc;
            box-shadow: 0 6px 20px rgba(6, 182, 212, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.35);
            transition: transform 0.14s ease, filter 0.18s ease;
        }
        @media (hover: hover) {
            .btn-cyan:hover { transform: translateY(-1px);
            filter: brightness(1.07); }
        }
        .btn-cyan:active {
            transform: translateY(1px) scale(0.98);
        }
        .btn-emerald {
            background: linear-gradient(135deg, #10b981 0%, #059669 100%);
            color: #ffffff;
            border: 1px solid #6ee7b7;
            box-shadow: 0 6px 20px rgba(16, 185, 129, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.35);
            transition: transform 0.14s ease, filter 0.18s ease;
        }
        @media (hover: hover) {
            .btn-emerald:hover { transform: translateY(-1px);
            filter: brightness(1.07); }
        }
        .btn-emerald:active {
            transform: translateY(1px) scale(0.98);
        }
        @keyframes pulseAlert {
            0%, 100% {
                box-shadow: 0 0 0 0 rgba(244, 63, 94, 0.7);
                border-color: #fb7185;
            }
            50% {
                box-shadow: 0 0 0 8px rgba(244, 63, 94, 0);
                border-color: #fda4af;
            }
        }
        .pulse-rescue {
            animation: pulseAlert 1.35s infinite;
            background: rgba(159, 18, 57, 0.85) !important;
        }
        @keyframes orbPopIn {
            0% {
                opacity: 0;
                transform: translate(-50%, -50%) scale(0.45);
            }
            100% {
                opacity: 1;
                transform: translate(-50%, -50%) scale(1);
            }
        }
        @keyframes shakeError {
            0%, 100% { transform: translate(-50%, -50%) translateX(0); }
            25% { transform: translate(-50%, -50%) translateX(-7px); }
            75% { transform: translate(-50%, -50%) translateX(7px); }
        }
        @keyframes shakeInline {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-6px); }
            75% { transform: translateX(6px); }
        }
        .astral-orb {
            position: absolute;
            transform: translate(-50%, -50%);
            animation: orbPopIn 0.22s cubic-bezier(0.22, 1, 0.36, 1) forwards;
            transition: background-color 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease;
        }
        @media (hover: hover) {
            .astral-orb:hover { border-color: #fde68a;
            box-shadow: 0 0 22px rgba(251, 191, 36, 0.55); }
        }
        .astral-orb-wrong {
            animation: shakeError 0.32s ease;
            background: rgba(159, 18, 57, 0.9) !important;
            border-color: #fb7185 !important;
            color: #fecdd3 !important;
            pointer-events: none;
            opacity: 0.65;
        }
        .comma-shake {
            animation: shakeInline 0.32s ease;
        }
        .astrolabe-petal {
            transition: fill 0.16s ease, stroke 0.16s ease, transform 0.16s ease;
            cursor: pointer;
            pointer-events: auto;
        }
        @media (hover: hover) {
            .astrolabe-petal:hover { fill: rgba(14, 165, 233, 0.38);
            stroke: #fde68a; }
        }
        .astrolabe-petal-wrong {
            fill: rgba(159, 18, 57, 0.65) !important;
            stroke: #fb7185 !important;
            opacity: 0.45;
            pointer-events: none;
        }
        .custom-scroll::-webkit-scrollbar {
            width: 6px;
        }
        .custom-scroll::-webkit-scrollbar-track {
            background: rgba(15, 23, 42, 0.4);
            border-radius: 999px;
        }
        .custom-scroll::-webkit-scrollbar-thumb {
            background: rgba(148, 163, 184, 0.35);
            border-radius: 999px;
        }
    `;
export const TAILWIND_PRISMA = String.raw`*,:after,:before{--tw-border-spacing-x:0;--tw-border-spacing-y:0;--tw-translate-x:0;--tw-translate-y:0;--tw-rotate:0;--tw-skew-x:0;--tw-skew-y:0;--tw-scale-x:1;--tw-scale-y:1;--tw-pan-x: ;--tw-pan-y: ;--tw-pinch-zoom: ;--tw-scroll-snap-strictness:proximity;--tw-gradient-from-position: ;--tw-gradient-via-position: ;--tw-gradient-to-position: ;--tw-ordinal: ;--tw-slashed-zero: ;--tw-numeric-figure: ;--tw-numeric-spacing: ;--tw-numeric-fraction: ;--tw-ring-inset: ;--tw-ring-offset-width:0px;--tw-ring-offset-color:#fff;--tw-ring-color:rgba(59,130,246,.5);--tw-ring-offset-shadow:0 0 #0000;--tw-ring-shadow:0 0 #0000;--tw-shadow:0 0 #0000;--tw-shadow-colored:0 0 #0000;--tw-blur: ;--tw-brightness: ;--tw-contrast: ;--tw-grayscale: ;--tw-hue-rotate: ;--tw-invert: ;--tw-saturate: ;--tw-sepia: ;--tw-drop-shadow: ;--tw-backdrop-blur: ;--tw-backdrop-brightness: ;--tw-backdrop-contrast: ;--tw-backdrop-grayscale: ;--tw-backdrop-hue-rotate: ;--tw-backdrop-invert: ;--tw-backdrop-opacity: ;--tw-backdrop-saturate: ;--tw-backdrop-sepia: ;--tw-contain-size: ;--tw-contain-layout: ;--tw-contain-paint: ;--tw-contain-style: }::backdrop{--tw-border-spacing-x:0;--tw-border-spacing-y:0;--tw-translate-x:0;--tw-translate-y:0;--tw-rotate:0;--tw-skew-x:0;--tw-skew-y:0;--tw-scale-x:1;--tw-scale-y:1;--tw-pan-x: ;--tw-pan-y: ;--tw-pinch-zoom: ;--tw-scroll-snap-strictness:proximity;--tw-gradient-from-position: ;--tw-gradient-via-position: ;--tw-gradient-to-position: ;--tw-ordinal: ;--tw-slashed-zero: ;--tw-numeric-figure: ;--tw-numeric-spacing: ;--tw-numeric-fraction: ;--tw-ring-inset: ;--tw-ring-offset-width:0px;--tw-ring-offset-color:#fff;--tw-ring-color:rgba(59,130,246,.5);--tw-ring-offset-shadow:0 0 #0000;--tw-ring-shadow:0 0 #0000;--tw-shadow:0 0 #0000;--tw-shadow-colored:0 0 #0000;--tw-blur: ;--tw-brightness: ;--tw-contrast: ;--tw-grayscale: ;--tw-hue-rotate: ;--tw-invert: ;--tw-saturate: ;--tw-sepia: ;--tw-drop-shadow: ;--tw-backdrop-blur: ;--tw-backdrop-brightness: ;--tw-backdrop-contrast: ;--tw-backdrop-grayscale: ;--tw-backdrop-hue-rotate: ;--tw-backdrop-invert: ;--tw-backdrop-opacity: ;--tw-backdrop-saturate: ;--tw-backdrop-sepia: ;--tw-contain-size: ;--tw-contain-layout: ;--tw-contain-paint: ;--tw-contain-style: }/*! tailwindcss v3.4.17 | MIT License | https://tailwindcss.com*/*,:after,:before{box-sizing:border-box;border:0 solid #e5e7eb}:after,:before{--tw-content:""}:host,html{line-height:1.5;-webkit-text-size-adjust:100%;-moz-tab-size:4;-o-tab-size:4;tab-size:4;font-family:ui-sans-serif,system-ui,sans-serif,Apple Color Emoji,Segoe UI Emoji,Segoe UI Symbol,Noto Color Emoji;font-feature-settings:normal;font-variation-settings:normal;-webkit-tap-highlight-color:transparent}body{margin:0;line-height:inherit}hr{height:0;color:inherit;border-top-width:1px}abbr:where([title]){-webkit-text-decoration:underline dotted;text-decoration:underline dotted}h1,h2,h3,h4,h5,h6{font-size:inherit;font-weight:inherit}a{color:inherit;text-decoration:inherit}b,strong{font-weight:bolder}code,kbd,pre,samp{font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,Liberation Mono,Courier New,monospace;font-feature-settings:normal;font-variation-settings:normal;font-size:1em}small{font-size:80%}sub,sup{font-size:75%;line-height:0;position:relative;vertical-align:baseline}sub{bottom:-.25em}sup{top:-.5em}table{text-indent:0;border-color:inherit;border-collapse:collapse}button,input,optgroup,select,textarea{font-family:inherit;font-feature-settings:inherit;font-variation-settings:inherit;font-size:100%;font-weight:inherit;line-height:inherit;letter-spacing:inherit;color:inherit;margin:0;padding:0}button,select{text-transform:none}button,input:where([type=button]),input:where([type=reset]),input:where([type=submit]){-webkit-appearance:button;background-color:transparent;background-image:none}:-moz-focusring{outline:auto}:-moz-ui-invalid{box-shadow:none}progress{vertical-align:baseline}::-webkit-inner-spin-button,::-webkit-outer-spin-button{height:auto}[type=search]{-webkit-appearance:textfield;outline-offset:-2px}::-webkit-search-decoration{-webkit-appearance:none}::-webkit-file-upload-button{-webkit-appearance:button;font:inherit}summary{display:list-item}blockquote,dd,dl,figure,h1,h2,h3,h4,h5,h6,hr,p,pre{margin:0}fieldset{margin:0}fieldset,legend{padding:0}menu,ol,ul{list-style:none;margin:0;padding:0}dialog{padding:0}textarea{resize:vertical}input::-moz-placeholder,textarea::-moz-placeholder{opacity:1;color:#9ca3af}input::placeholder,textarea::placeholder{opacity:1;color:#9ca3af}[role=button],button{cursor:pointer}:disabled{cursor:default}audio,canvas,embed,iframe,img,object,svg,video{display:block;vertical-align:middle}img,video{max-width:100%;height:auto}[hidden]:where(:not([hidden=until-found])){display:none}.container{width:100%}@media (min-width:640px){.container{max-width:640px}}@media (min-width:768px){.container{max-width:768px}}@media (min-width:1024px){.container{max-width:1024px}}@media (min-width:1280px){.container{max-width:1280px}}@media (min-width:1536px){.container{max-width:1536px}}.pointer-events-none{pointer-events:none}.pointer-events-auto{pointer-events:auto}.fixed{position:fixed}.absolute{position:absolute}.relative{position:relative}.inset-0{inset:0}.z-10{z-index:10}.z-20{z-index:20}.z-30{z-index:30}.col-span-2{grid-column:span 2/span 2}.mx-0\.5{margin-left:.125rem;margin-right:.125rem}.mx-auto{margin-left:auto;margin-right:auto}.my-3{margin-top:.75rem;margin-bottom:.75rem}.mb-0\.5{margin-bottom:.125rem}.mb-1{margin-bottom:.25rem}.mb-1\.5{margin-bottom:.375rem}.mb-2{margin-bottom:.5rem}.mb-2\.5{margin-bottom:.625rem}.mb-3{margin-bottom:.75rem}.mb-4{margin-bottom:1rem}.mb-5{margin-bottom:1.25rem}.ml-1{margin-left:.25rem}.ml-auto{margin-left:auto}.mr-1{margin-right:.25rem}.mr-1\.5{margin-right:.375rem}.mt-0\.5{margin-top:.125rem}.mt-1{margin-top:.25rem}.mt-1\.5{margin-top:.375rem}.block{display:block}.inline-block{display:inline-block}.flex{display:flex}.inline-flex{display:inline-flex}.table{display:table}.grid{display:grid}.hidden{display:none}.h-10{height:2.5rem}.h-11{height:2.75rem}.h-2\.5{height:.625rem}.h-7{height:1.75rem}.h-\[36px\]{height:36px}.h-\[44px\]{height:44px}.h-\[50px\]{height:50px}.h-full{height:100%}.max-h-\[88vh\]{max-height:88vh}.max-h-\[92vh\]{max-height:92vh}.w-11{width:2.75rem}.w-2\.5{width:.625rem}.w-3\.5{width:.875rem}.w-6{width:1.5rem}.w-\[290px\]{width:290px}.w-\[320px\]{width:320px}.w-full{width:100%}.w-px{width:1px}.min-w-\[245px\]{min-width:245px}.min-w-\[60px\]{min-width:60px}.min-w-\[66px\]{min-width:66px}.min-w-\[70px\]{min-width:70px}.min-w-\[78px\]{min-width:78px}.max-w-2xl{max-width:42rem}.max-w-4xl{max-width:56rem}.max-w-\[250px\]{max-width:250px}.max-w-full{max-width:100%}.max-w-lg{max-width:32rem}.max-w-md{max-width:28rem}.max-w-xl{max-width:36rem}.flex-1{flex:1 1 0%}.shrink-0{flex-shrink:0}.-translate-x-1\/2{--tw-translate-x:-50%}.-translate-x-1\/2,.-translate-y-1\/2{transform:translate(var(--tw-translate-x),var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.-translate-y-1\/2{--tw-translate-y:-50%}.-translate-y-full{--tw-translate-y:-100%}.-translate-y-full,.scale-110{transform:translate(var(--tw-translate-x),var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.scale-110{--tw-scale-x:1.1;--tw-scale-y:1.1}.transform{transform:translate(var(--tw-translate-x),var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.cursor-ew-resize{cursor:ew-resize}.cursor-grab{cursor:grab}.cursor-pointer{cursor:pointer}.touch-none{touch-action:none}.select-none{-webkit-user-select:none;-moz-user-select:none;user-select:none}.select-text{-webkit-user-select:text;-moz-user-select:text;user-select:text}.resize{resize:both}.list-inside{list-style-position:inside}.list-disc{list-style-type:disc}.grid-cols-1{grid-template-columns:repeat(1,minmax(0,1fr))}.grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}.grid-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}.grid-cols-6{grid-template-columns:repeat(6,minmax(0,1fr))}.flex-col{flex-direction:column}.flex-wrap{flex-wrap:wrap}.items-start{align-items:flex-start}.items-end{align-items:flex-end}.items-center{align-items:center}.justify-center{justify-content:center}.justify-between{justify-content:space-between}.gap-1{gap:.25rem}.gap-1\.5{gap:.375rem}.gap-2{gap:.5rem}.gap-2\.5{gap:.625rem}.gap-3{gap:.75rem}.space-y-1>:not([hidden])~:not([hidden]){--tw-space-y-reverse:0;margin-top:calc(.25rem*(1 - var(--tw-space-y-reverse)));margin-bottom:calc(.25rem*var(--tw-space-y-reverse))}.space-y-1\.5>:not([hidden])~:not([hidden]){--tw-space-y-reverse:0;margin-top:calc(.375rem*(1 - var(--tw-space-y-reverse)));margin-bottom:calc(.375rem*var(--tw-space-y-reverse))}.space-y-3>:not([hidden])~:not([hidden]){--tw-space-y-reverse:0;margin-top:calc(.75rem*(1 - var(--tw-space-y-reverse)));margin-bottom:calc(.75rem*var(--tw-space-y-reverse))}.overflow-y-auto{overflow-y:auto}.truncate{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.break-words{overflow-wrap:break-word}.rounded{border-radius:.25rem}.rounded-2xl{border-radius:1rem}.rounded-3xl{border-radius:1.5rem}.rounded-full{border-radius:9999px}.rounded-lg{border-radius:.5rem}.rounded-sm{border-radius:.125rem}.rounded-xl{border-radius:.75rem}.border{border-width:1px}.border-2{border-width:2px}.border-b{border-bottom-width:1px}.border-t{border-top-width:1px}.border-amber-300{--tw-border-opacity:1;border-color:rgb(252 211 77/var(--tw-border-opacity,1))}.border-amber-300\/65{border-color:rgba(252,211,77,.65)}.border-amber-300\/70{border-color:rgba(252,211,77,.7)}.border-amber-300\/85{border-color:rgba(252,211,77,.85)}.border-amber-400{--tw-border-opacity:1;border-color:rgb(251 191 36/var(--tw-border-opacity,1))}.border-amber-400\/30{border-color:rgba(251,191,36,.3)}.border-amber-400\/35{border-color:rgba(251,191,36,.35)}.border-amber-400\/45{border-color:rgba(251,191,36,.45)}.border-amber-400\/50{border-color:rgba(251,191,36,.5)}.border-amber-400\/70{border-color:rgba(251,191,36,.7)}.border-amber-400\/75{border-color:rgba(251,191,36,.75)}.border-cyan-300{--tw-border-opacity:1;border-color:rgb(103 232 249/var(--tw-border-opacity,1))}.border-cyan-300\/80{border-color:rgba(103,232,249,.8)}.border-cyan-300\/85{border-color:rgba(103,232,249,.85)}.border-cyan-400{--tw-border-opacity:1;border-color:rgb(34 211 238/var(--tw-border-opacity,1))}.border-cyan-400\/30{border-color:rgba(34,211,238,.3)}.border-cyan-400\/35{border-color:rgba(34,211,238,.35)}.border-cyan-400\/40{border-color:rgba(34,211,238,.4)}.border-cyan-400\/50{border-color:rgba(34,211,238,.5)}.border-cyan-400\/60{border-color:rgba(34,211,238,.6)}.border-cyan-400\/65{border-color:rgba(34,211,238,.65)}.border-cyan-400\/75{border-color:rgba(34,211,238,.75)}.border-emerald-300\/80{border-color:rgba(110,231,183,.8)}.border-emerald-400\/60{border-color:rgba(52,211,153,.6)}.border-purple-300\/35{border-color:rgba(216,180,254,.35)}.border-purple-400\/75{border-color:rgba(192,132,252,.75)}.border-rose-400{--tw-border-opacity:1;border-color:rgb(251 113 133/var(--tw-border-opacity,1))}.border-rose-400\/50{border-color:rgba(251,113,133,.5)}.border-rose-400\/60{border-color:rgba(251,113,133,.6)}.border-rose-400\/70{border-color:rgba(251,113,133,.7)}.border-white\/10{border-color:hsla(0,0%,100%,.1)}.border-white\/15{border-color:hsla(0,0%,100%,.15)}.bg-amber-400{--tw-bg-opacity:1;background-color:rgb(251 191 36/var(--tw-bg-opacity,1))}.bg-amber-400\/30{background-color:rgba(251,191,36,.3)}.bg-amber-500\/20{background-color:rgba(245,158,11,.2)}.bg-amber-500\/30{background-color:rgba(245,158,11,.3)}.bg-cyan-400{--tw-bg-opacity:1;background-color:rgb(34 211 238/var(--tw-bg-opacity,1))}.bg-cyan-500\/15{background-color:rgba(6,182,212,.15)}.bg-cyan-500\/20{background-color:rgba(6,182,212,.2)}.bg-cyan-500\/35{background-color:rgba(6,182,212,.35)}.bg-purple-400{--tw-bg-opacity:1;background-color:rgb(192 132 252/var(--tw-bg-opacity,1))}.bg-rose-500\/30{background-color:rgba(244,63,94,.3)}.bg-rose-950\/90{background-color:rgba(76,5,25,.9)}.bg-rose-950\/95{background-color:rgba(76,5,25,.95)}.bg-slate-800\/80{background-color:rgba(30,41,59,.8)}.bg-slate-800\/90{background-color:rgba(30,41,59,.9)}.bg-slate-900\/75{background-color:rgba(15,23,42,.75)}.bg-slate-900\/80{background-color:rgba(15,23,42,.8)}.bg-slate-900\/85{background-color:rgba(15,23,42,.85)}.bg-slate-900\/90{background-color:rgba(15,23,42,.9)}.bg-slate-900\/95{background-color:rgba(15,23,42,.95)}.bg-slate-950\/55{background-color:rgba(2,6,23,.55)}.bg-slate-950\/70{background-color:rgba(2,6,23,.7)}.bg-slate-950\/75{background-color:rgba(2,6,23,.75)}.bg-slate-950\/90{background-color:rgba(2,6,23,.9)}.bg-slate-950\/95{background-color:rgba(2,6,23,.95)}.bg-white\/15{background-color:hsla(0,0%,100%,.15)}.bg-gradient-to-r{background-image:linear-gradient(to right,var(--tw-gradient-stops))}.from-amber-200{--tw-gradient-from:#fde68a var(--tw-gradient-from-position);--tw-gradient-to:hsla(48,97%,77%,0) var(--tw-gradient-to-position);--tw-gradient-stops:var(--tw-gradient-from),var(--tw-gradient-to)}.via-cyan-200{--tw-gradient-to:rgba(165,243,252,0) var(--tw-gradient-to-position);--tw-gradient-stops:var(--tw-gradient-from),#a5f3fc var(--tw-gradient-via-position),var(--tw-gradient-to)}.to-emerald-200{--tw-gradient-to:#a7f3d0 var(--tw-gradient-to-position)}.bg-clip-text{-webkit-background-clip:text;background-clip:text}.p-2\.5{padding:.625rem}.p-3{padding:.75rem}.p-3\.5{padding:.875rem}.p-4{padding:1rem}.p-5{padding:1.25rem}.p-6{padding:1.5rem}.px-1{padding-left:.25rem;padding-right:.25rem}.px-1\.5{padding-left:.375rem;padding-right:.375rem}.px-2{padding-left:.5rem;padding-right:.5rem}.px-2\.5{padding-left:.625rem;padding-right:.625rem}.px-3{padding-left:.75rem;padding-right:.75rem}.px-3\.5{padding-left:.875rem;padding-right:.875rem}.px-4{padding-left:1rem;padding-right:1rem}.px-5{padding-left:1.25rem;padding-right:1.25rem}.py-0\.5{padding-top:.125rem;padding-bottom:.125rem}.py-1{padding-top:.25rem;padding-bottom:.25rem}.py-1\.5{padding-top:.375rem;padding-bottom:.375rem}.py-2{padding-top:.5rem;padding-bottom:.5rem}.py-2\.5{padding-top:.625rem;padding-bottom:.625rem}.py-3{padding-top:.75rem;padding-bottom:.75rem}.py-3\.5{padding-top:.875rem;padding-bottom:.875rem}.py-4{padding-top:1rem;padding-bottom:1rem}.pb-3{padding-bottom:.75rem}.pb-4{padding-bottom:1rem}.pr-1{padding-right:.25rem}.pt-1{padding-top:.25rem}.pt-1\.5{padding-top:.375rem}.text-left{text-align:left}.text-center{text-align:center}.font-sans{font-family:ui-sans-serif,system-ui,sans-serif,Apple Color Emoji,Segoe UI Emoji,Segoe UI Symbol,Noto Color Emoji}.text-2xl{font-size:1.5rem;line-height:2rem}.text-3xl{font-size:1.875rem;line-height:2.25rem}.text-\[10px\]{font-size:10px}.text-\[11px\]{font-size:11px}.text-base{font-size:1rem;line-height:1.5rem}.text-lg{font-size:1.125rem;line-height:1.75rem}.text-sm{font-size:.875rem;line-height:1.25rem}.text-xl{font-size:1.25rem;line-height:1.75rem}.text-xs{font-size:.75rem;line-height:1rem}.font-black{font-weight:900}.font-bold{font-weight:700}.font-extrabold{font-weight:800}.font-medium{font-weight:500}.font-semibold{font-weight:600}.uppercase{text-transform:uppercase}.tracking-\[0\.2em\]{letter-spacing:.2em}.tracking-wide{letter-spacing:.025em}.tracking-wider{letter-spacing:.05em}.tracking-widest{letter-spacing:.1em}.text-amber-100{--tw-text-opacity:1;color:rgb(254 243 199/var(--tw-text-opacity,1))}.text-amber-200{--tw-text-opacity:1;color:rgb(253 230 138/var(--tw-text-opacity,1))}.text-amber-300{--tw-text-opacity:1;color:rgb(252 211 77/var(--tw-text-opacity,1))}.text-cyan-200{--tw-text-opacity:1;color:rgb(165 243 252/var(--tw-text-opacity,1))}.text-cyan-300{--tw-text-opacity:1;color:rgb(103 232 249/var(--tw-text-opacity,1))}.text-cyan-300\/80{color:rgba(103,232,249,.8)}.text-emerald-100{--tw-text-opacity:1;color:rgb(209 250 229/var(--tw-text-opacity,1))}.text-emerald-300{--tw-text-opacity:1;color:rgb(110 231 183/var(--tw-text-opacity,1))}.text-purple-300{--tw-text-opacity:1;color:rgb(216 180 254/var(--tw-text-opacity,1))}.text-rose-100{--tw-text-opacity:1;color:rgb(255 228 230/var(--tw-text-opacity,1))}.text-rose-200{--tw-text-opacity:1;color:rgb(254 205 211/var(--tw-text-opacity,1))}.text-rose-300{--tw-text-opacity:1;color:rgb(253 164 175/var(--tw-text-opacity,1))}.text-slate-100{--tw-text-opacity:1;color:rgb(241 245 249/var(--tw-text-opacity,1))}.text-slate-200{--tw-text-opacity:1;color:rgb(226 232 240/var(--tw-text-opacity,1))}.text-slate-300{--tw-text-opacity:1;color:rgb(203 213 225/var(--tw-text-opacity,1))}.text-slate-400{--tw-text-opacity:1;color:rgb(148 163 184/var(--tw-text-opacity,1))}.text-slate-500{--tw-text-opacity:1;color:rgb(100 116 139/var(--tw-text-opacity,1))}.text-slate-600{--tw-text-opacity:1;color:rgb(71 85 105/var(--tw-text-opacity,1))}.text-slate-950{--tw-text-opacity:1;color:rgb(2 6 23/var(--tw-text-opacity,1))}.text-transparent{color:transparent}.text-white{--tw-text-opacity:1;color:rgb(255 255 255/var(--tw-text-opacity,1))}.text-white\/20{color:hsla(0,0%,100%,.2)}.underline{text-decoration-line:underline}.line-through{text-decoration-line:line-through}.opacity-35{opacity:.35}.opacity-40{opacity:.4}.opacity-45{opacity:.45}.shadow{--tw-shadow:0 1px 3px 0 rgba(0,0,0,.1),0 1px 2px -1px rgba(0,0,0,.1);--tw-shadow-colored:0 1px 3px 0 var(--tw-shadow-color),0 1px 2px -1px var(--tw-shadow-color)}.shadow,.shadow-2xl{box-shadow:var(--tw-ring-offset-shadow,0 0 #0000),var(--tw-ring-shadow,0 0 #0000),var(--tw-shadow)}.shadow-2xl{--tw-shadow:0 25px 50px -12px rgba(0,0,0,.25);--tw-shadow-colored:0 25px 50px -12px var(--tw-shadow-color)}.shadow-lg{--tw-shadow:0 10px 15px -3px rgba(0,0,0,.1),0 4px 6px -4px rgba(0,0,0,.1);--tw-shadow-colored:0 10px 15px -3px var(--tw-shadow-color),0 4px 6px -4px var(--tw-shadow-color)}.shadow-lg,.shadow-md{box-shadow:var(--tw-ring-offset-shadow,0 0 #0000),var(--tw-ring-shadow,0 0 #0000),var(--tw-shadow)}.shadow-md{--tw-shadow:0 4px 6px -1px rgba(0,0,0,.1),0 2px 4px -2px rgba(0,0,0,.1);--tw-shadow-colored:0 4px 6px -1px var(--tw-shadow-color),0 2px 4px -2px var(--tw-shadow-color)}.shadow-xl{--tw-shadow:0 20px 25px -5px rgba(0,0,0,.1),0 8px 10px -6px rgba(0,0,0,.1);--tw-shadow-colored:0 20px 25px -5px var(--tw-shadow-color),0 8px 10px -6px var(--tw-shadow-color);box-shadow:var(--tw-ring-offset-shadow,0 0 #0000),var(--tw-ring-shadow,0 0 #0000),var(--tw-shadow)}.shadow-amber-400\/50{--tw-shadow-color:rgba(251,191,36,.5);--tw-shadow:var(--tw-shadow-colored)}.blur{--tw-blur:blur(8px)}.blur,.filter{filter:var(--tw-blur) var(--tw-brightness) var(--tw-contrast) var(--tw-grayscale) var(--tw-hue-rotate) var(--tw-invert) var(--tw-saturate) var(--tw-sepia) var(--tw-drop-shadow)}.backdrop-blur-md{--tw-backdrop-blur:blur(12px)}.backdrop-blur-md,.backdrop-blur-sm{-webkit-backdrop-filter:var(--tw-backdrop-blur) var(--tw-backdrop-brightness) var(--tw-backdrop-contrast) var(--tw-backdrop-grayscale) var(--tw-backdrop-hue-rotate) var(--tw-backdrop-invert) var(--tw-backdrop-opacity) var(--tw-backdrop-saturate) var(--tw-backdrop-sepia);backdrop-filter:var(--tw-backdrop-blur) var(--tw-backdrop-brightness) var(--tw-backdrop-contrast) var(--tw-backdrop-grayscale) var(--tw-backdrop-hue-rotate) var(--tw-backdrop-invert) var(--tw-backdrop-opacity) var(--tw-backdrop-saturate) var(--tw-backdrop-sepia)}.backdrop-blur-sm{--tw-backdrop-blur:blur(4px)}.backdrop-filter{-webkit-backdrop-filter:var(--tw-backdrop-blur) var(--tw-backdrop-brightness) var(--tw-backdrop-contrast) var(--tw-backdrop-grayscale) var(--tw-backdrop-hue-rotate) var(--tw-backdrop-invert) var(--tw-backdrop-opacity) var(--tw-backdrop-saturate) var(--tw-backdrop-sepia);backdrop-filter:var(--tw-backdrop-blur) var(--tw-backdrop-brightness) var(--tw-backdrop-contrast) var(--tw-backdrop-grayscale) var(--tw-backdrop-hue-rotate) var(--tw-backdrop-invert) var(--tw-backdrop-opacity) var(--tw-backdrop-saturate) var(--tw-backdrop-sepia)}.transition{transition-property:color,background-color,border-color,text-decoration-color,fill,stroke,opacity,box-shadow,transform,filter,-webkit-backdrop-filter;transition-property:color,background-color,border-color,text-decoration-color,fill,stroke,opacity,box-shadow,transform,filter,backdrop-filter;transition-property:color,background-color,border-color,text-decoration-color,fill,stroke,opacity,box-shadow,transform,filter,backdrop-filter,-webkit-backdrop-filter;transition-timing-function:cubic-bezier(.4,0,.2,1);transition-duration:.15s}.transition-colors{transition-property:color,background-color,border-color,text-decoration-color,fill,stroke;transition-timing-function:cubic-bezier(.4,0,.2,1);transition-duration:.15s}.transition-opacity{transition-property:opacity;transition-timing-function:cubic-bezier(.4,0,.2,1);transition-duration:.15s}.transition-transform{transition-property:transform;transition-timing-function:cubic-bezier(.4,0,.2,1);transition-duration:.15s}@media (hover:hover) and (pointer:fine){.hover\:border-purple-300:hover{--tw-border-opacity:1;border-color:rgb(216 180 254/var(--tw-border-opacity,1))}.hover\:bg-cyan-400\/25:hover{background-color:rgba(34,211,238,.25)}.hover\:text-cyan-300:hover{--tw-text-opacity:1;color:rgb(103 232 249/var(--tw-text-opacity,1))}.hover\:text-white:hover{--tw-text-opacity:1;color:rgb(255 255 255/var(--tw-text-opacity,1))}.hover\:underline:hover{text-decoration-line:underline}}.focus\:border-cyan-400:focus{--tw-border-opacity:1;border-color:rgb(34 211 238/var(--tw-border-opacity,1))}.focus\:outline-none:focus{outline:2px solid transparent;outline-offset:2px}@media (min-width:640px){.sm\:col-span-1{grid-column:span 1/span 1}.sm\:flex{display:flex}.sm\:hidden{display:none}.sm\:w-\[330px\]{width:330px}.sm\:w-\[370px\]{width:370px}.sm\:w-auto{width:auto}.sm\:max-w-md{max-width:28rem}.sm\:grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}.sm\:flex-row{flex-direction:row}.sm\:items-center{align-items:center}.sm\:gap-5{gap:1.25rem}.sm\:p-5{padding:1.25rem}.sm\:p-6{padding:1.5rem}.sm\:p-7{padding:1.75rem}.sm\:p-8{padding:2rem}.sm\:text-2xl{font-size:1.5rem;line-height:2rem}.sm\:text-3xl{font-size:1.875rem;line-height:2.25rem}.sm\:text-4xl{font-size:2.25rem;line-height:2.5rem}.sm\:text-5xl{font-size:3rem;line-height:1}.sm\:text-base{font-size:1rem;line-height:1.5rem}.sm\:text-lg{font-size:1.125rem;line-height:1.75rem}.sm\:text-sm{font-size:.875rem;line-height:1.25rem}}@media (min-width:1024px){.lg\:grid-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}}`;
export const GABARIT_PRISMA = String.raw`
    <!-- Scène 3D WebGL plein écran -->
    <div id="canvas-container"></div>

    <!-- =================================================================== -->
    <!-- 1. ÉCRAN D'ACCUEIL PRINCIPAL                                        -->
    <!-- =================================================================== -->
    <div id="screen-menu" class="fixed inset-0 z-20 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-sm">
        <div class="glass-panel max-w-2xl w-full rounded-3xl p-6 sm:p-8 text-center border-cyan-400/30">
            <div class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 text-xs font-bold tracking-widest uppercase mb-3">
                <span>✦ Sanctuaire Mathématique 3D • Classe de 6ème ✦</span>
            </div>

            <h1 class="font-title text-3xl sm:text-5xl font-extrabold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-cyan-200 to-emerald-200 mb-2">
                PRISMA 6ème
            </h1>
            <p class="text-sm sm:text-base text-slate-300 font-medium mb-5">
                L'Architecte des Nombres — Calcule, encadre et franchis les sanctuaires flottants
            </p>

            <!-- Sélecteur Mode Calcul Fluide / Mode Libre & Nombre de Gemmes -->
            <div class="max-w-xl mx-auto mb-5 bg-slate-900/80 border border-white/15 rounded-2xl p-3.5 text-left space-y-3">
                <!-- 1. Choix du Mode de Jeu (Calcul Fluide vs Mode Libre) -->
                <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                    <div>
                        <div class="text-xs font-extrabold text-amber-300">1. Mode d'apprentissage :</div>
                        <p id="menu-mode-desc" class="text-[11px] text-slate-400 mt-0.5">
                            Calcul fluide requis avant chaque mouvement (modifiable aussi en jeu).
                        </p>
                    </div>
                    <div class="grid grid-cols-2 gap-1.5 w-full sm:w-auto shrink-0 text-xs font-bold">
                        <button id="btn-mode-calc" type="button" class="btn-emerald rounded-xl px-3 py-2 text-center cursor-pointer">
                            ✨ Calcul Fluide
                        </button>
                        <button id="btn-mode-free" type="button" class="glass-button rounded-xl px-3 py-2 text-center text-slate-200 cursor-pointer">
                            🧭 Mode Libre
                        </button>
                    </div>
                </div>

                <div id="menu-calc-options" class="space-y-3 transition-opacity">
                    <!-- 2. Sélecteur des 9 présentations des solutions (dont 4 styles Origine + Calcul -> Gemme) -->
                    <div>
                        <div class="text-[11px] font-bold text-slate-300 mb-1.5">2. Présentation des propositions (4 styles <span class="text-amber-300">Origine + Calcul ──▶ Gemme</span> en tête) :</div>
                        <div id="menu-style-selector" class="grid grid-cols-3 gap-1.5 text-[11px] font-bold">
                            <button data-style="linked3d" type="button" class="style-select-btn btn-cyan rounded-xl py-2 px-1.5 text-center cursor-pointer">🔗 Rayons 3D</button>
                            <button data-style="constellation" type="button" class="style-select-btn glass-button rounded-xl py-2 px-1.5 text-center text-amber-200 cursor-pointer">⚡ Constellation</button>
                            <button data-style="bridges" type="button" class="style-select-btn glass-button rounded-xl py-2 px-1.5 text-center text-amber-200 cursor-pointer">🌉 Ponts Calcul</button>
                            <button data-style="prism" type="button" class="style-select-btn glass-button rounded-xl py-2 px-1.5 text-center text-amber-200 cursor-pointer">🔮 Prisme</button>
                            <button data-style="arc" type="button" class="style-select-btn glass-button rounded-xl py-2 px-1.5 text-center text-slate-200 cursor-pointer">🌈 Arc Céleste</button>
                            <button data-style="scale" type="button" class="style-select-btn glass-button rounded-xl py-2 px-1.5 text-center text-slate-200 cursor-pointer">📏 Droite 6ème</button>
                            <button data-style="astrolabe" type="button" class="style-select-btn glass-button rounded-xl py-2 px-1.5 text-center text-slate-200 cursor-pointer">🧭 Astrolabe</button>
                            <button data-style="gems3d" type="button" class="style-select-btn glass-button rounded-xl py-2 px-1.5 text-center text-slate-200 cursor-pointer">💎 Gemmes 3D</button>
                            <button data-style="target" type="button" class="style-select-btn glass-button rounded-xl py-2 px-1.5 text-center text-slate-200 cursor-pointer">🎯 Rosace Cible</button>
                        </div>
                    </div>

                    <!-- 3. Sélecteur du nombre de gemmes / propositions (Progressif 2->6 ou fixe 2 à 6) -->
                    <div>
                        <div class="text-[11px] font-bold text-slate-300 mb-1.5">3. Nombre de propositions / gemmes :</div>
                        <div id="menu-count-selector" class="grid grid-cols-6 gap-1.5 text-[11px] font-bold">
                            <button data-count="prog" type="button" class="count-select-btn btn-gold rounded-xl py-1.5 px-1 text-center col-span-2 sm:col-span-1 cursor-pointer" title="2 au Ch.1, puis 3, 4, 5 jusqu'à 6">📈 2→6</button>
                            <button data-count="2" type="button" class="count-select-btn glass-button rounded-xl py-1.5 px-1 text-center text-slate-200 cursor-pointer">2</button>
                            <button data-count="3" type="button" class="count-select-btn glass-button rounded-xl py-1.5 px-1 text-center text-slate-200 cursor-pointer">3</button>
                            <button data-count="4" type="button" class="count-select-btn glass-button rounded-xl py-1.5 px-1 text-center text-slate-200 cursor-pointer">4</button>
                            <button data-count="5" type="button" class="count-select-btn glass-button rounded-xl py-1.5 px-1 text-center text-slate-200 cursor-pointer">5</button>
                            <button data-count="6" type="button" class="count-select-btn glass-button rounded-xl py-1.5 px-1 text-center text-slate-200 cursor-pointer">6</button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Boutons des Modes de Jeu -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg mx-auto mb-5">
                <button id="btn-open-campaign" type="button" class="btn-gold rounded-2xl py-3.5 px-5 font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer">
                    <span>🏛️</span>
                    <span>Campagne (56 Niveaux)</span>
                </button>
                <button id="btn-open-endless" type="button" class="btn-cyan rounded-2xl py-3.5 px-5 font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer">
                    <span>♾️</span>
                    <span>Défi Infini 6ème</span>
                </button>
            </div>

            <div class="flex flex-wrap items-center justify-center gap-2.5 text-xs">
                <button id="btn-open-memo" type="button" class="glass-button rounded-xl px-4 py-2 font-semibold text-amber-200 flex items-center gap-1.5 cursor-pointer">
                    <span>📖</span>
                    <span>Mémo de Cours 6ème</span>
                </button>
                <button id="btn-menu-sound" type="button" class="glass-button rounded-xl px-4 py-2 font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer">
                    <span id="menu-sound-icon">🔊</span>
                    <span id="menu-sound-label">Son activé</span>
                </button>
            </div>
        </div>
    </div>

    <!-- =================================================================== -->
    <!-- 2. ÉCRAN SÉLECTION DES 56 NIVEAUX DE CAMPAGNE                       -->
    <!-- =================================================================== -->
    <div id="screen-levels" class="fixed inset-0 z-20 hidden items-center justify-center p-3 sm:p-6 bg-slate-950/75 backdrop-blur-md">
        <div class="glass-panel max-w-4xl w-full max-h-[92vh] rounded-3xl p-5 sm:p-7 flex flex-col border-amber-400/30">
            <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
                <div>
                    <div class="text-xs uppercase tracking-widest text-amber-300 font-bold">Progression Programme de 6ème</div>
                    <h2 class="font-title text-xl sm:text-2xl font-bold text-white">Les 56 Sanctuaires d'Archimède</h2>
                </div>
                <div class="flex items-center gap-3">
                    <div class="bg-slate-900/80 border border-amber-400/30 rounded-xl px-3 py-1.5 text-xs font-bold text-amber-300">
                        ⭐ <span id="total-stars-count">0</span> / 168
                    </div>
                    <button id="btn-back-from-levels" type="button" class="glass-button rounded-xl px-4 py-2 text-xs font-bold text-slate-200 cursor-pointer">
                        ← Accueil
                    </button>
                </div>
            </div>

            <!-- Filtres par Chapitre -->
            <div id="chapter-filters" class="flex flex-wrap gap-1.5 py-3 border-b border-white/10 text-xs font-semibold">
                <button data-chap="all" type="button" class="chap-filter-btn btn-gold rounded-xl px-3 py-1.5 cursor-pointer">Tous (56)</button>
                <button data-chap="1" type="button" class="chap-filter-btn glass-button rounded-xl px-3 py-1.5 text-slate-200 cursor-pointer">Ch.1 Divisibilité (16)</button>
                <button data-chap="2" type="button" class="chap-filter-btn glass-button rounded-xl px-3 py-1.5 text-slate-200 cursor-pointer">Ch.2 ×10 / ×100</button>
                <button data-chap="3" type="button" class="chap-filter-btn glass-button rounded-xl px-3 py-1.5 text-slate-200 cursor-pointer">Ch.3 Fractions</button>
                <button data-chap="4" type="button" class="chap-filter-btn glass-button rounded-xl px-3 py-1.5 text-slate-200 cursor-pointer">Ch.4 Encadrer</button>
                <button data-chap="5" type="button" class="chap-filter-btn glass-button rounded-xl px-3 py-1.5 text-slate-200 cursor-pointer">Ch.5 Cycles [∞]</button>
                <button data-chap="6" type="button" class="chap-filter-btn glass-button rounded-xl px-3 py-1.5 text-slate-200 cursor-pointer">Ch.6 Maîtrise</button>
                <button data-chap="7" type="button" class="chap-filter-btn glass-button rounded-xl px-3 py-1.5 text-amber-200 cursor-pointer">Ch.7 Chemins & Limite</button>
            </div>

            <!-- Grille des niveaux -->
            <div id="levels-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 overflow-y-auto custom-scroll py-4 pr-1 flex-1"></div>
        </div>
    </div>

    <!-- =================================================================== -->
    <!-- 3. ÉCRAN CONFIGURATION DU DÉFI INFINI 6ÈME                          -->
    <!-- =================================================================== -->
    <div id="screen-endless" class="fixed inset-0 z-20 hidden items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md">
        <div class="glass-panel max-w-lg w-full rounded-3xl p-6 sm:p-8 text-center border-cyan-400/35">
            <div class="text-xs uppercase tracking-[0.2em] text-cyan-300 font-bold mb-1">Générateur Vérifié par Solveur</div>
            <h2 class="font-title text-2xl sm:text-3xl font-bold text-white mb-2">Défi Infini 6ème</h2>
            <p class="text-xs sm:text-sm text-slate-300 mb-5">
                Enchaîne des sanctuaires générés sur mesure et garantis 100 % résolubles.
            </p>

            <div class="text-left mb-4">
                <div class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">1. Choisis un thème :</div>
                <div class="grid grid-cols-2 gap-2 text-xs font-semibold">
                    <button data-theme="all" type="button" class="endless-theme-btn btn-cyan rounded-xl p-2.5 text-left cursor-pointer">🌟 Tout le programme</button>
                    <button data-theme="div" type="button" class="endless-theme-btn glass-button rounded-xl p-2.5 text-left text-slate-200 cursor-pointer">🔢 Divisibilité & Entiers</button>
                    <button data-theme="dec" type="button" class="endless-theme-btn glass-button rounded-xl p-2.5 text-left text-slate-200 cursor-pointer">🔟 Décimaux & ×10/100</button>
                    <button data-theme="frac" type="button" class="endless-theme-btn glass-button rounded-xl p-2.5 text-left text-slate-200 cursor-pointer">🍰 Fractions & %</button>
                </div>
            </div>

            <div class="text-left mb-5">
                <div class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">2. Niveau de difficulté :</div>
                <div class="grid grid-cols-3 gap-2 text-xs font-bold">
                    <button data-diff="1" type="button" class="endless-diff-btn btn-gold rounded-xl py-2.5 px-2 text-center cursor-pointer">Apprenti</button>
                    <button data-diff="2" type="button" class="endless-diff-btn glass-button rounded-xl py-2.5 px-2 text-center text-slate-200 cursor-pointer">Architecte</button>
                    <button data-diff="3" type="button" class="endless-diff-btn glass-button rounded-xl py-2.5 px-2 text-center text-slate-200 cursor-pointer">Archimède</button>
                </div>
            </div>

            <div class="flex items-center justify-between bg-slate-900/75 rounded-2xl px-4 py-2.5 mb-5 border border-white/10 text-xs">
                <span class="text-slate-300">Meilleur score Défi Infini :</span>
                <span id="endless-best-display" class="font-mono-num font-extrabold text-cyan-300 text-sm">0 pt</span>
            </div>

            <div class="flex gap-3">
                <button id="btn-back-from-endless" type="button" class="glass-button rounded-2xl py-3 px-5 text-sm font-bold text-slate-200 cursor-pointer">
                    ← Retour
                </button>
                <button id="btn-start-endless" type="button" class="btn-gold flex-1 rounded-2xl py-3 px-5 text-sm font-extrabold cursor-pointer">
                    Lancer le Défi 🚀
                </button>
            </div>
        </div>
    </div>

    <!-- =================================================================== -->
    <!-- 4. INTERFACE EN JEU (HUD)                                           -->
    <!-- =================================================================== -->
    <div id="screen-hud" class="fixed inset-0 z-10 hidden flex-col justify-between p-3 sm:p-5 pointer-events-none">
        <!-- Barre supérieure -->
        <div class="flex flex-col gap-2">
            <div class="flex flex-wrap items-center justify-between gap-2">
                <!-- Gauche : Menu & Titre du niveau -->
                <div class="flex items-center gap-2 pointer-events-auto">
                    <button id="btn-hud-menu" type="button" class="glass-button rounded-xl px-3 py-2 text-xs font-bold text-slate-200 cursor-pointer">
                        ☰ Menu
                    </button>
                    <div class="glass-panel rounded-2xl px-3.5 py-1.5">
                        <div id="hud-chapter-label" class="text-[10px] uppercase tracking-wider text-cyan-300 font-bold">Chapitre 1 • Niveau 1</div>
                        <div id="hud-level-title" class="text-xs sm:text-sm font-bold text-white">L'Éveil du Gardien</div>
                    </div>
                </div>

                <!-- Centre : Valeur du Gardien & Objectif -->
                <div class="glass-panel rounded-2xl px-4 py-1.5 flex items-center gap-3 sm:gap-5 border-cyan-400/40 pointer-events-auto">
                    <div class="text-center">
                        <div class="text-[10px] uppercase tracking-wider text-cyan-300 font-bold">Gardien</div>
                        <div id="hud-current-val" class="font-mono-num text-lg sm:text-2xl font-extrabold text-white">3</div>
                    </div>
                    <div class="h-7 w-px bg-white/15"></div>
                    <div class="text-center">
                        <div id="hud-target-label" class="text-[10px] uppercase tracking-wider text-amber-300 font-bold">Cible Portail</div>
                        <div id="hud-target-val" class="font-mono-num text-lg sm:text-2xl font-extrabold text-amber-300">8</div>
                    </div>
                </div>

                <!-- Droite : Actions Anti-Blocage & Outils -->
                <div class="flex items-center gap-1.5 pointer-events-auto">
                    <button id="btn-overview" type="button" title="Voir tout le sanctuaire (V)" class="glass-button rounded-xl px-3 py-2 text-xs font-bold text-cyan-200 cursor-pointer">
                        🗺️ Plan
                    </button>
                    <button id="btn-undo" type="button" title="Annuler le dernier coup (Z)" class="glass-button rounded-xl px-3 py-2 text-xs font-bold text-slate-100 cursor-pointer">
                        ↩ Annuler
                    </button>
                    <button id="btn-restart" type="button" title="Recommencer le niveau (R)" class="glass-button rounded-xl px-3 py-2 text-xs font-bold text-amber-200 cursor-pointer">
                        ↻ Rejouer
                    </button>
                    <button id="btn-hint" type="button" title="Indice pédagogique (H)" class="glass-button rounded-xl px-3 py-2 text-xs font-bold text-emerald-300 cursor-pointer">
                        💡 Indice
                    </button>
                    <button id="btn-scratchpad" type="button" title="Ardoise de brouillon" class="glass-button rounded-xl px-2.5 py-2 text-xs font-bold text-cyan-200 cursor-pointer">
                        📝
                    </button>
                    <button id="btn-hud-memo" type="button" title="Mémo de cours 6ème" class="glass-button rounded-xl px-2.5 py-2 text-xs font-bold text-amber-200 cursor-pointer">
                        ?
                    </button>
                </div>
            </div>

            <!-- Sous-barre : Statistiques & Chaîne de calcul -->
            <div class="flex flex-wrap items-center justify-between gap-2">
                <div id="hud-stats-campaign" class="glass-panel rounded-full px-3.5 py-1 text-xs text-slate-200 flex flex-wrap items-center gap-2 pointer-events-auto">
                    <span>Coups : <strong id="hud-moves" class="text-white">0</strong> <span class="text-slate-400">(Par <span id="hud-par">3</span>)</span></span>
                    <span id="hud-moves-limit-pill" class="hidden px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-200 font-bold">⚡ 4 restants</span>
                    <span class="text-slate-500">•</span>
                    <button id="hud-calc-mode-pill" type="button" title="Alterner Calcul Fluide / Mode Libre" class="text-emerald-300 hover:underline font-semibold cursor-pointer">✨ Calcul Fluide</button>
                    <span class="text-slate-500">•</span>
                    <button id="hud-style-cycle-btn" type="button" title="Changer la présentation des réponses" class="text-amber-300 hover:underline font-semibold cursor-pointer">🔗 Rayons 3D ↻</button>
                    <span class="text-slate-500">•</span>
                    <button id="hud-count-cycle-btn" type="button" title="Changer le nombre de gemmes (Progressif 2→6 ou 2 à 6)" class="text-cyan-300 hover:underline font-semibold cursor-pointer">📈 2→6 (2) ↻</button>
                </div>

                <div id="hud-stats-endless" class="glass-panel rounded-full px-3.5 py-1 text-xs text-slate-200 hidden flex-wrap items-center gap-2 pointer-events-auto">
                    <span>Portails : <strong id="hud-endless-solved" class="text-emerald-300">0</strong></span>
                    <span class="text-slate-500">•</span>
                    <span>Score : <strong id="hud-endless-score" class="text-amber-300">0</strong></span>
                    <span id="hud-endless-limit-pill" class="hidden px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-200 font-bold">⚡ 5 restants</span>
                    <span class="text-slate-500">•</span>
                    <button id="hud-endless-calc-pill" type="button" title="Alterner Calcul Fluide / Mode Libre" class="text-emerald-300 hover:underline font-semibold cursor-pointer">✨ Calcul</button>
                    <span class="text-slate-500">•</span>
                    <button id="hud-endless-style-btn" type="button" title="Changer la présentation des réponses" class="text-amber-300 hover:underline font-semibold cursor-pointer">🔗 Rayons 3D ↻</button>
                    <span class="text-slate-500">•</span>
                    <button id="hud-endless-count-btn" type="button" title="Changer le nombre de gemmes" class="text-cyan-300 hover:underline font-semibold cursor-pointer">📈 2→6 (2) ↻</button>
                </div>

                <div id="hud-equation-strip" class="glass-panel rounded-full px-3.5 py-1 text-xs font-mono-num text-cyan-200 pointer-events-auto truncate max-w-full sm:max-w-md">
                    Départ : 3
                </div>
            </div>

            <!-- Bannière d'alerte Impasse (Anti-Blocage) -->
            <div id="deadlock-banner" class="hidden mx-auto glass-panel border-rose-400/70 bg-rose-950/90 rounded-2xl px-4 py-2 text-xs sm:text-sm font-bold text-rose-100 pointer-events-auto text-center">
                ⚠️ Impasse détectée : aucun chemin ne mène plus au portail. Clique sur <span class="underline text-amber-300">Annuler (Z)</span> ou <span class="underline text-amber-300">Rejouer (R)</span> !
            </div>

            <!-- Bannière d'Indice Pédagogique -->
            <div id="hint-banner" class="hidden mx-auto max-w-xl glass-panel border-emerald-400/60 bg-slate-900/90 rounded-2xl px-4 py-2.5 text-xs sm:text-sm text-emerald-100 pointer-events-auto text-center"></div>

            <!-- Toast d'information pédagogique -->
            <div id="toast-banner" class="hidden mx-auto max-w-xl glass-panel border-amber-400/70 bg-slate-900/95 rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-semibold text-amber-100 pointer-events-auto text-center"></div>
        </div>

        <!-- Infobulle de survol de dalle -->
        <div id="tile-tooltip" class="hidden fixed z-30 glass-panel rounded-xl px-3 py-2 text-xs pointer-events-none border-cyan-400/40">
            <div id="tooltip-math" class="font-mono-num font-bold text-white"></div>
            <div id="tooltip-note" class="text-[11px] text-slate-300 mt-0.5"></div>
        </div>

        <!-- Barre inférieure : Légende & Croix Directionnelle -->
        <div class="flex items-end justify-between gap-2.5">
            <div class="glass-panel rounded-2xl px-3.5 py-2 text-[11px] text-slate-300 hidden sm:flex items-center gap-3 pointer-events-auto">
                <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-amber-400 inline-block"></span> Dalle 1×</span>
                <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-cyan-400 inline-block"></span> Dalle ∞</span>
                <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-purple-400 inline-block"></span> Pont</span>
                <span class="text-slate-400">• Clic sur dalle, Flèches / ZQSD, Glisser pour tourner</span>
            </div>

            <!-- Croix directionnelle tactile -->
            <div id="dpad-container" class="flex sm:hidden items-center gap-1 pointer-events-auto ml-auto">
                <button data-dir="left" type="button" class="dpad-btn glass-button rounded-xl w-11 h-11 font-bold text-white cursor-pointer">◀</button>
                <div class="flex flex-col gap-1">
                    <button data-dir="up" type="button" class="dpad-btn glass-button rounded-xl w-11 h-11 font-bold text-white cursor-pointer">▲</button>
                    <button data-dir="down" type="button" class="dpad-btn glass-button rounded-xl w-11 h-11 font-bold text-white cursor-pointer">▼</button>
                </div>
                <button data-dir="right" type="button" class="dpad-btn glass-button rounded-xl w-11 h-11 font-bold text-white cursor-pointer">▶</button>
            </div>
        </div>
    </div>

    <!-- =================================================================== -->
    <!-- 5A. MÉCANIQUE 1 : CHOIX FLUIDE MULTI-STYLES (6 PRÉSENTATIONS)       -->
    <!-- =================================================================== -->
    <div id="astral-ring-overlay" class="fixed inset-0 z-20 hidden pointer-events-none">
        <!-- Couche graphique SVG (Arc Céleste, Droite Graduée 6ème, Astrolabe ou Rayons Liés) -->
        <svg id="astral-svg-layer" class="fixed inset-0 w-full h-full pointer-events-none"></svg>

        <!-- Cartouche d'opération + Mini-sélecteur en direct des 6 modes & nombre de gemmes -->
        <div id="astral-center-pill" class="fixed transform -translate-x-1/2 -translate-y-1/2 glass-panel rounded-2xl px-3.5 py-2 border-amber-400/75 text-center pointer-events-auto shadow-2xl min-w-[245px]">
            <div class="flex items-center justify-between gap-2">
                <span id="astral-mode-badge" class="text-[10px] uppercase tracking-wider text-amber-300 font-extrabold">🌈 Arc Céleste</span>
                <button id="btn-cancel-astral" type="button" title="Annuler (Échap)" class="text-slate-400 hover:text-white text-xs font-bold px-1.5 py-0.5 rounded bg-slate-800/90 cursor-pointer">✕</button>
            </div>
            <div id="astral-expr-text" class="font-mono-num text-base sm:text-lg font-extrabold text-white mt-0.5">
                16 × 3/4 = ?
            </div>
            <!-- Barre de switch rapide en direct entre les 9 présentations (4 Origine+Calcul en premier) -->
            <div id="live-style-switcher" class="flex flex-wrap items-center justify-center gap-1 mt-1.5 pt-1.5 border-t border-white/10">
                <button data-style="linked3d" type="button" title="Rayons Orbitaux 3D (Origine + Calcul)" class="live-style-btn px-1.5 py-0.5 rounded-lg text-xs cursor-pointer">🔗</button>
                <button data-style="constellation" type="button" title="Constellation d'Équations" class="live-style-btn px-1.5 py-0.5 rounded-lg text-xs cursor-pointer">⚡</button>
                <button data-style="bridges" type="button" title="Ponts de Calcul" class="live-style-btn px-1.5 py-0.5 rounded-lg text-xs cursor-pointer">🌉</button>
                <button data-style="prism" type="button" title="Prisme Réfracteur" class="live-style-btn px-1.5 py-0.5 rounded-lg text-xs cursor-pointer">🔮</button>
                <span class="text-white/20 text-xs">|</span>
                <button data-style="arc" type="button" title="Arc Céleste" class="live-style-btn px-1.5 py-0.5 rounded-lg text-xs cursor-pointer">🌈</button>
                <button data-style="scale" type="button" title="Droite Graduée 6ème" class="live-style-btn px-1.5 py-0.5 rounded-lg text-xs cursor-pointer">📏</button>
                <button data-style="astrolabe" type="button" title="Astrolabe Circulaire" class="live-style-btn px-1.5 py-0.5 rounded-lg text-xs cursor-pointer">🧭</button>
                <button data-style="gems3d" type="button" title="Gemmes en Orbite 3D" class="live-style-btn px-1.5 py-0.5 rounded-lg text-xs cursor-pointer">💎</button>
                <button data-style="target" type="button" title="Rosace sur Dalle Cible" class="live-style-btn px-1.5 py-0.5 rounded-lg text-xs cursor-pointer">🎯</button>
            </div>
            <!-- Barre de switch rapide en direct du nombre de gemmes / choix (2 à 6 ou Progressif) -->
            <div id="live-count-switcher" class="flex items-center justify-center gap-1 mt-1 pt-1 border-t border-white/10 text-[11px] font-bold">
                <button data-count="prog" type="button" title="Mode Progressif (2→6)" class="live-count-btn px-1.5 py-0.5 rounded-lg cursor-pointer">📈</button>
                <button data-count="2" type="button" title="2 propositions" class="live-count-btn px-1.5 py-0.5 rounded-lg cursor-pointer">2</button>
                <button data-count="3" type="button" title="3 propositions" class="live-count-btn px-1.5 py-0.5 rounded-lg cursor-pointer">3</button>
                <button data-count="4" type="button" title="4 propositions" class="live-count-btn px-1.5 py-0.5 rounded-lg cursor-pointer">4</button>
                <button data-count="5" type="button" title="5 propositions" class="live-count-btn px-1.5 py-0.5 rounded-lg cursor-pointer">5</button>
                <button data-count="6" type="button" title="6 propositions" class="live-count-btn px-1.5 py-0.5 rounded-lg cursor-pointer">6</button>
            </div>
            <div id="astral-tip-text" class="hidden text-[11px] font-semibold text-rose-300 mt-1 max-w-[250px] mx-auto"></div>
        </div>

        <!-- Conteneur des pastilles / étiquettes de réponses -->
        <div id="astral-orbs-container" class="fixed inset-0 pointer-events-none"></div>
    </div>

    <!-- =================================================================== -->
    <!-- 5B. MÉCANIQUE 2 : LA VIRGULE MAGNÉTIQUE GLISSANTE (×10, ×100, ÷10) -->
    <!-- =================================================================== -->
    <div id="sliding-comma-overlay" class="fixed inset-0 z-20 hidden pointer-events-none">
        <div id="comma-widget-card" class="fixed transform -translate-x-1/2 -translate-y-1/2 glass-panel rounded-3xl p-4 sm:p-5 border-cyan-400/75 pointer-events-auto shadow-2xl w-[320px] sm:w-[370px] text-center">
            <div class="flex items-center justify-between mb-1.5">
                <span class="text-[10px] uppercase tracking-widest text-cyan-300 font-extrabold">🧲 Virgule Magnétique</span>
                <button id="btn-cancel-comma" type="button" title="Annuler (Échap)" class="text-slate-400 hover:text-white text-xs font-bold px-2 py-0.5 rounded bg-slate-800/90 cursor-pointer">✕</button>
            </div>

            <div id="comma-expr-header" class="font-mono-num text-base sm:text-lg font-extrabold text-amber-300 mb-1">
                2,5 × 10
            </div>
            <p class="text-[11px] text-slate-300 mb-3">
                Fais glisser la virgule dorée (ou clique un cran / ◀ ▶) :
            </p>

            <!-- Rail interactif des chiffres et crans de virgule -->
            <div id="comma-rail" class="relative bg-slate-950/95 border border-cyan-400/40 rounded-2xl py-3 px-2 mb-2.5 flex items-center justify-center select-none touch-none cursor-ew-resize"></div>

            <!-- Aperçu propre du nombre formé -->
            <div class="flex items-center justify-between bg-slate-900/85 border border-white/10 rounded-xl px-3 py-1.5 mb-2.5 text-xs">
                <span class="text-slate-400">Nombre formé :</span>
                <span id="comma-preview-val" class="font-mono-num text-base font-extrabold text-white">2,5</span>
            </div>

            <div id="comma-feedback" class="hidden rounded-xl px-2.5 py-1.5 text-[11px] font-semibold bg-rose-950/90 border border-rose-400/50 text-rose-200 mb-2.5"></div>

            <div class="flex items-center gap-2">
                <button id="btn-comma-left" type="button" title="Décaler à gauche" class="glass-button rounded-xl px-3 py-2 text-xs font-extrabold text-cyan-200 cursor-pointer">◀ Rang</button>
                <button id="btn-comma-validate" type="button" class="btn-emerald flex-1 rounded-xl py-2 px-3 text-xs sm:text-sm font-extrabold cursor-pointer">Valider ✓</button>
                <button id="btn-comma-right" type="button" title="Décaler à droite" class="glass-button rounded-xl px-3 py-2 text-xs font-extrabold text-cyan-200 cursor-pointer">Rang ▶</button>
            </div>
        </div>
    </div>

    <!-- =================================================================== -->
    <!-- 5C. MÉCANIQUE 3 : ÉTIQUETTES ÉCLAIR AU-DESSUS DES PONTS             -->
    <!-- =================================================================== -->
    <div id="bridge-tags-overlay" class="fixed inset-0 z-20 hidden pointer-events-none">
        <div id="bridge-tags-anchor" class="fixed transform -translate-x-1/2 -translate-y-full pointer-events-auto flex flex-col items-center gap-1.5 w-[290px] sm:w-[330px]">
            <div class="glass-panel rounded-2xl px-3.5 py-2 border-purple-400/75 w-full flex items-center justify-between gap-2 shadow-xl">
                <div class="text-left">
                    <div class="text-[10px] uppercase tracking-wider text-purple-300 font-extrabold">🌉 Pont [<span id="bridge-tag-cond">DIV. 9</span>]</div>
                    <div class="text-xs text-slate-200">Gardien : <strong id="bridge-tag-val" class="font-mono-num text-cyan-300">18</strong> — Pourquoi ?</div>
                </div>
                <button id="btn-close-bridge" type="button" title="Fermer (Échap)" class="text-slate-400 hover:text-white text-xs font-bold px-2 py-1 rounded bg-slate-800/90 cursor-pointer">✕</button>
            </div>
            <div id="bridge-choices-list" class="flex flex-col gap-1.5 w-full"></div>
            <div id="bridge-feedback" class="hidden glass-panel rounded-xl px-3 py-1.5 text-[11px] font-semibold bg-rose-950/95 border-rose-400/60 text-rose-200 w-full text-center"></div>
        </div>
    </div>

    <!-- =================================================================== -->
    <!-- 6. MODALE VICTOIRE / BILAN D'ÉTAPE                                  -->
    <!-- =================================================================== -->
    <div id="modal-victory" class="fixed inset-0 z-30 hidden items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md">
        <div class="glass-panel max-w-md w-full rounded-3xl p-6 sm:p-7 text-center border-amber-400/45">
            <div id="victory-badge" class="text-xs uppercase tracking-widest text-amber-300 font-bold mb-1">Chapitre 1 • Niveau 1</div>
            <h2 id="victory-title" class="font-title text-2xl sm:text-3xl font-bold text-white mb-2">Sanctuaire Franchi !</h2>

            <div id="victory-stars" class="text-3xl sm:text-4xl tracking-widest my-3">⭐⭐⭐</div>

            <div class="bg-slate-900/80 border border-white/10 rounded-2xl p-3.5 mb-4 text-xs space-y-1.5 text-left">
                <div class="flex justify-between">
                    <span class="text-slate-400">Déplacements :</span>
                    <span id="victory-moves" class="font-bold text-white">3 coups (Par : 3)</span>
                </div>
                <div class="flex justify-between">
                    <span class="text-slate-400">Précision de calcul :</span>
                    <span id="victory-accuracy" class="font-bold text-emerald-300">100 % sans erreur ✨</span>
                </div>
                <div class="pt-1.5 border-t border-white/10">
                    <div class="text-slate-400 mb-0.5">Chaîne mathématique :</div>
                    <div id="victory-equation" class="font-mono-num text-cyan-200 break-words">3 + 5 → 8</div>
                </div>
            </div>

            <div class="flex flex-wrap gap-2">
                <button id="btn-victory-levels" type="button" class="glass-button rounded-2xl py-3 px-4 text-xs font-bold text-slate-200 cursor-pointer">
                    Niveaux
                </button>
                <button id="btn-victory-replay" type="button" class="glass-button rounded-2xl py-3 px-4 text-xs font-bold text-amber-200 cursor-pointer">
                    ↻ Rejouer
                </button>
                <button id="btn-victory-next" type="button" class="btn-gold flex-1 rounded-2xl py-3 px-4 text-xs sm:text-sm font-extrabold cursor-pointer">
                    Niveau Suivant →
                </button>
            </div>
        </div>
    </div>

    <!-- =================================================================== -->
    <!-- 7. MODALE MÉMO DE COURS 6ÈME                                        -->
    <!-- =================================================================== -->
    <div id="modal-memo" class="fixed inset-0 z-30 hidden items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md">
        <div class="glass-panel max-w-2xl w-full max-h-[88vh] rounded-3xl p-5 sm:p-7 flex flex-col border-amber-400/35">
            <div class="flex items-center justify-between pb-3 border-b border-white/10">
                <div>
                    <div class="text-xs uppercase tracking-widest text-amber-300 font-bold">Outil de Révision</div>
                    <h2 class="font-title text-xl sm:text-2xl font-bold text-white">Mémo Mathématiques 6ème</h2>
                </div>
                <button id="btn-close-memo" type="button" class="glass-button rounded-xl px-3.5 py-2 text-xs font-bold text-slate-200 cursor-pointer">
                    ✕ Fermer
                </button>
            </div>

            <div class="overflow-y-auto custom-scroll py-4 pr-1 space-y-3 text-xs sm:text-sm text-slate-200">
                <div class="bg-slate-900/75 rounded-2xl p-3.5 border border-white/10">
                    <h3 class="font-bold text-cyan-300 mb-1">1. Critères de divisibilité (Nombres entiers)</h3>
                    <ul class="list-disc list-inside space-y-1 text-slate-300">
                        <li><strong>Pair (divisible par 2) :</strong> se termine par 0, 2, 4, 6 ou 8.</li>
                        <li><strong>Divisible par 5 :</strong> se termine par 0 ou 5.</li>
                        <li><strong>Divisible par 3 :</strong> la somme de ses chiffres est un multiple de 3 (ex : 15 → 1 + 5 = 6).</li>
                        <li><strong>Divisible par 9 :</strong> la somme de ses chiffres est un multiple de 9 (ex : 18 → 1 + 8 = 9).</li>
                        <li><strong>Divisible par 4 :</strong> le nombre formé par les deux derniers chiffres est dans la table de 4.</li>
                    </ul>
                </div>

                <div class="bg-slate-900/75 rounded-2xl p-3.5 border border-white/10">
                    <h3 class="font-bold text-amber-300 mb-1">2. Multiplier ou diviser par 10, 100</h3>
                    <ul class="list-disc list-inside space-y-1 text-slate-300">
                        <li><strong>× 10 / × 100 :</strong> on décale la virgule de 1 ou 2 rangs vers la <strong>droite</strong> (ex : 2,5 × 10 = 25).</li>
                        <li><strong>÷ 10 / ÷ 100 :</strong> on décale la virgule de 1 ou 2 rangs vers la <strong>gauche</strong> (ex : 320 ÷ 100 = 3,2).</li>
                    </ul>
                </div>

                <div class="bg-slate-900/75 rounded-2xl p-3.5 border border-white/10">
                    <h3 class="font-bold text-emerald-300 mb-1">3. Fractions usuelles & Pourcentages</h3>
                    <ul class="list-disc list-inside space-y-1 text-slate-300">
                        <li><strong>1/2 = 0,5</strong> • <strong>1/4 = 0,25</strong> • <strong>3/4 = 0,75</strong> • <strong>7/10 = 0,7</strong> • <strong>5/100 = 0,05</strong>.</li>
                        <li><strong>Prendre les 3/4 d'un nombre :</strong> on divise par 4, puis on multiplie par 3 (ex : 16 × 3/4 = 4 × 3 = 12).</li>
                        <li><strong>Pourcentages :</strong> 25 % = le quart (÷ 4) • 20 % = le cinquième (÷ 5).</li>
                    </ul>
                </div>

                <div class="bg-slate-900/75 rounded-2xl p-3.5 border border-white/10">
                    <h3 class="font-bold text-purple-300 mb-1">4. Intercaler deux nombres décimaux</h3>
                    <p class="text-slate-300">
                        On peut toujours ajouter des zéros inutiles à droite de la partie décimale :
                        <strong>2,4 = 2,40</strong> et <strong>2,5 = 2,50</strong>, donc <strong>2,48</strong> est strictement compris entre 2,4 et 2,5.
                    </p>
                </div>
            </div>
        </div>
    </div>

    <!-- =================================================================== -->
    <!-- 8. MODALE ARDOISE DE BROUILLON                                      -->
    <!-- =================================================================== -->
    <div id="modal-scratchpad" class="fixed inset-0 z-30 hidden items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
        <div class="glass-panel max-w-md w-full rounded-3xl p-5 border-cyan-400/35">
            <div class="flex items-center justify-between mb-2">
                <span class="text-xs uppercase tracking-wider text-cyan-300 font-bold">📝 Ardoise de Brouillon</span>
                <div class="flex gap-1.5">
                    <button id="btn-clear-scratchpad" type="button" class="glass-button rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-300 cursor-pointer">Effacer</button>
                    <button id="btn-close-scratchpad" type="button" class="glass-button rounded-lg px-2.5 py-1 text-xs font-bold text-slate-200 cursor-pointer">✕</button>
                </div>
            </div>
            <textarea id="scratchpad-area" rows="6" placeholder="Pose tes calculs intermédiaires ici (ex : 16 ÷ 4 = 4, puis 4 × 3 = 12)..." class="w-full rounded-2xl bg-slate-950/90 border border-white/15 p-3 font-mono-num text-sm text-white focus:outline-none focus:border-cyan-400 select-text"></textarea>
        </div>
    </div>

    `;

/**
 * ========================================================================
 * 1. ARITHMÉTIQUE DÉCIMALE EXACTE EN VIRGULE FIXE (ÉCHELLE × 10 000)
 * ========================================================================
 */
const SCALE = 10000;

function toFixedMath(num) {
    return Math.round(num * SCALE);
}

function isIntegerFixed(fixedVal) {
    return fixedVal % SCALE === 0;
}

function formatFR(fixedVal) {
    if (fixedVal === null || fixedVal === undefined || Number.isNaN(fixedVal)) return '?';
    const neg = fixedVal < 0;
    const abs = Math.abs(Math.round(fixedVal));
    const intPart = Math.floor(abs / SCALE);
    const fracRaw = abs % SCALE;
    let result = String(intPart);
    if (fracRaw !== 0) {
        const fracStr = String(fracRaw).padStart(4, '0').replace(/0+$/, '');
        result += ',' + fracStr;
    }
    return neg ? '-' + result : result;
}

function parseFRInput(rawStr) {
    if (typeof rawStr !== 'string') return null;
    const cleaned = rawStr.trim().replace(/\s+/g, '').replace(',', '.');
    if (cleaned === '' || cleaned === '.' || cleaned === '-') return null;
    if (!/^-?\d+(\.\d+)?$/.test(cleaned)) return null;
    const parsed = Number(cleaned);
    if (!Number.isFinite(parsed)) return null;
    return Math.round(parsed * SCALE);
}

function sumOfDigits(intVal) {
    return String(Math.abs(intVal))
        .split('')
        .reduce((acc, ch) => acc + parseInt(ch, 10), 0);
}

function checkBridgeCondition(fixedVal, cond) {
    if (cond === 'PAIR') {
        return isIntegerFixed(fixedVal) && Math.abs(fixedVal / SCALE) % 2 === 0;
    }
    if (cond === 'IMPAIR') {
        return isIntegerFixed(fixedVal) && Math.abs(fixedVal / SCALE) % 2 === 1;
    }
    if (cond === 'DIV. 3') {
        return isIntegerFixed(fixedVal) && sumOfDigits(fixedVal / SCALE) % 3 === 0;
    }
    if (cond === 'DIV. 4') {
        return isIntegerFixed(fixedVal) && Math.abs(fixedVal / SCALE) % 4 === 0;
    }
    if (cond === 'DIV. 5') {
        return isIntegerFixed(fixedVal) && Math.abs(fixedVal / SCALE) % 5 === 0;
    }
    if (cond === 'DIV. 9') {
        return isIntegerFixed(fixedVal) && sumOfDigits(fixedVal / SCALE) % 9 === 0;
    }
    if (cond === 'ENTIER') {
        return isIntegerFixed(fixedVal);
    }
    if (cond === 'DÉCIMAL') {
        return !isIntegerFixed(fixedVal);
    }
    if (cond.includes('< x <')) {
        const parts = cond.split('< x <');
        const low = parseFRInput(parts[0]);
        const high = parseFRInput(parts[1]);
        if (low === null || high === null) return false;
        return fixedVal > low && fixedVal < high;
    }
    if (cond.startsWith('< ')) {
        const bound = parseFRInput(cond.slice(2));
        return bound !== null && fixedVal < bound;
    }
    if (cond.startsWith('> ')) {
        const bound = parseFRInput(cond.slice(2));
        return bound !== null && fixedVal > bound;
    }
    return false;
}

function computeTileOperation(currentFixed, tile) {
    if (!tile || tile.type !== 'op' || tile.op === 'none') {
        return { valid: true, newValue: currentFixed, expr: '' };
    }

    // Fraction d'un nombre (ex : × 3/4)
    if (tile.num !== undefined && tile.den !== undefined) {
        const numProd = currentFixed * tile.num;
        if (numProd % tile.den !== 0) {
            return { valid: false, reason: 'Le partage ne donne pas un décimal exact.' };
        }
        const nextVal = numProd / tile.den;
        return {
            valid: true,
            newValue: nextVal,
            expr: `× ${tile.dispVal || `${tile.num}/${tile.den}`}`
        };
    }

    const valFixed = toFixedMath(tile.val);
    const disp = tile.dispVal || formatFR(valFixed);

    if (tile.op === '+') {
        return { valid: true, newValue: currentFixed + valFixed, expr: `+ ${disp}` };
    }
    if (tile.op === '-') {
        if (currentFixed - valFixed < 0) {
            return { valid: false, reason: 'En 6ème, on reste sur des nombres positifs.' };
        }
        return { valid: true, newValue: currentFixed - valFixed, expr: `− ${disp}` };
    }
    if (tile.op === '×') {
        const raw = (currentFixed * valFixed) / SCALE;
        if (!Number.isInteger(raw) || Math.abs(raw) > 1000000 * SCALE) {
            return { valid: false, reason: 'Dépassement de précision décimale.' };
        }
        return { valid: true, newValue: raw, expr: `× ${disp}` };
    }
    if (tile.op === '÷') {
        if (valFixed === 0) return { valid: false, reason: 'Division par zéro impossible.' };
        const scaledNum = currentFixed * SCALE;
        if (scaledNum % valFixed !== 0) {
            return { valid: false, reason: 'Division non exacte.' };
        }
        return { valid: true, newValue: scaledNum / valFixed, expr: `÷ ${disp}` };
    }
    if (tile.op === '+%') {
        const prod = currentFixed * tile.val;
        if (prod % 100 !== 0) return { valid: false, reason: 'Pourcentage non exact.' };
        return { valid: true, newValue: currentFixed + prod / 100, expr: `+ ${tile.val} %` };
    }
    if (tile.op === '-%') {
        const prod = currentFixed * tile.val;
        if (prod % 100 !== 0) return { valid: false, reason: 'Pourcentage non exact.' };
        const nextVal = currentFixed - prod / 100;
        if (nextVal < 0) return { valid: false, reason: 'Résultat négatif.' };
        return { valid: true, newValue: nextVal, expr: `− ${tile.val} %` };
    }

    return { valid: false, reason: 'Opération inconnue.' };
}

/**
 * ========================================================================
 * 2. SYNTHÉTISEUR AUDIO WEB AUDIO API (SANS URL EXTERNE)
 * ========================================================================
 */
class SoundFX {
    constructor() {
        this.ctx = null;
        this.muted = false;
    }
    unlock() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) this.ctx = new AudioCtx();
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }
    playTone(freq, duration = 0.16, type = 'sine', gainVal = 0.12, delay = 0) {
        if (this.muted) return;
        this.unlock();
        if (!this.ctx) return;

        const now = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
    }
    playStep(fixedVal) {
        const scaleFreqs = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33];
        const idx = Math.abs(Math.round(fixedVal / SCALE)) % scaleFreqs.length;
        this.playTone(scaleFreqs[idx], 0.18, 'triangle', 0.12);
    }
    playBridge() {
        this.playTone(330, 0.14, 'sine', 0.11, 0);
        this.playTone(493.88, 0.22, 'sine', 0.12, 0.08);
    }
    playError() {
        this.playTone(185, 0.16, 'sawtooth', 0.09, 0);
        this.playTone(146.83, 0.22, 'sawtooth', 0.09, 0.11);
    }
    playVictory() {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((n, i) => this.playTone(n, 0.32, 'triangle', 0.14, i * 0.11));
    }
}
const sound = new SoundFX();

/**
 * ========================================================================
 * 3. BASE DE DONNÉES DES 46 NIVEAUX PROGRESSIFS DE 6ÈME (6 CHAPITRES)
 *    Chapitre 1 enrichi (16 niveaux très simples) + embranchements
 * ========================================================================
 */
/* Exportés pour tests/prisma.test.mjs, qui vérifie que chaque dalle des 56
   niveaux trouve sa compétence au carnet. */
export const CAMPAIGN_LEVELS = [
    // --- CHAPITRE 1 : NOMBRES ENTIERS & DIVISIBILITÉ (16 NIVEAUX TRÈS SIMPLES) ---
    {
        id: 1, chapter: 1, chapterName: 'Divisibilité',
        title: "L'Éveil du Gardien",
        concept: "Obtenir un nombre pair avec + 2",
        hint: "Choisis le chemin du nord : 2 + 2 = 4 (pair, ouvre le pont), tandis que 2 + 1 = 3 est impair.",
        startVal: 2, targetVal: 4,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 0, z: -1, type: 'op', op: 'none' },
            { x: 1, z: -1, type: 'op', op: '+', val: 2, consumable: true },
            { x: 2, z: -1, type: 'bridge', cond: 'PAIR' },
            { x: 2, z: 0, type: 'op', op: 'none' },
            { x: 3, z: 0, type: 'goal', targetVal: 4 },
            { x: 0, z: 1, type: 'op', op: 'none' },
            { x: 1, z: 1, type: 'op', op: '+', val: 1, consumable: true },
            { x: 2, z: 1, type: 'bridge', cond: 'PAIR' }
        ]
    },
    {
        id: 2, chapter: 1, chapterName: 'Divisibilité',
        title: "Le Sentier Impair",
        concept: "Obtenir un nombre impair avec + 1",
        hint: "4 + 1 = 5 est impair : emprunte le chemin du sud pour ouvrir le pont IMPAIR.",
        startVal: 4, targetVal: 5,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 0, z: -1, type: 'op', op: 'none' },
            { x: 1, z: -1, type: 'op', op: '+', val: 2, consumable: true },
            { x: 2, z: -1, type: 'bridge', cond: 'IMPAIR' },
            { x: 0, z: 1, type: 'op', op: 'none' },
            { x: 1, z: 1, type: 'op', op: '+', val: 1, consumable: true },
            { x: 2, z: 1, type: 'bridge', cond: 'IMPAIR' },
            { x: 2, z: 0, type: 'op', op: 'none' },
            { x: 3, z: 0, type: 'goal', targetVal: 5 }
        ]
    },
    {
        id: 3, chapter: 1, chapterName: 'Divisibilité',
        title: "Deux Petits Pas",
        concept: "Additionner deux petits nombres pairs/impairs",
        hint: "Avance tout droit : 1 + 1 = 2, puis 2 + 2 = 4 pour passer le pont PAIR.",
        startVal: 1, targetVal: 4,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 1, z: 0, type: 'op', op: '+', val: 1, consumable: true },
            { x: 2, z: 0, type: 'op', op: '+', val: 2, consumable: true },
            { x: 3, z: 0, type: 'bridge', cond: 'PAIR' },
            { x: 4, z: 0, type: 'goal', targetVal: 4 },
            { x: 1, z: 1, type: 'op', op: '+', val: 2, consumable: true },
            { x: 2, z: 1, type: 'bridge', cond: 'PAIR' }
        ]
    },
    {
        id: 4, chapter: 1, chapterName: 'Divisibilité',
        title: "Le Cap des Cinq",
        concept: "Critère de divisibilité par 5 (chiffre des unités 5)",
        hint: "Un nombre qui se termine par 5 est divisible par 5 : passe au nord pour faire 2 + 3 = 5.",
        startVal: 2, targetVal: 5,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 0, z: -1, type: 'op', op: 'none' },
            { x: 1, z: -1, type: 'op', op: '+', val: 3, consumable: true },
            { x: 2, z: -1, type: 'bridge', cond: 'DIV. 5' },
            { x: 2, z: 0, type: 'op', op: 'none' },
            { x: 3, z: 0, type: 'goal', targetVal: 5 },
            { x: 0, z: 1, type: 'op', op: 'none' },
            { x: 1, z: 1, type: 'op', op: '+', val: 2, consumable: true },
            { x: 2, z: 1, type: 'bridge', cond: 'DIV. 5' }
        ]
    },
    {
        id: 5, chapter: 1, chapterName: 'Divisibilité',
        title: "Le Pont de Dix",
        concept: "10 est à la fois divisible par 5 et pair",
        hint: "Fais 4 + 3 = 7, puis 7 + 3 = 10 : il se termine par 0, donc il ouvre DIV. 5 et PAIR !",
        startVal: 4, targetVal: 10,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 1, z: 0, type: 'op', op: '+', val: 3, consumable: true },
            { x: 2, z: 0, type: 'op', op: '+', val: 3, consumable: true },
            { x: 3, z: 0, type: 'bridge', cond: 'DIV. 5' },
            { x: 4, z: 0, type: 'bridge', cond: 'PAIR' },
            { x: 5, z: 0, type: 'goal', targetVal: 10 },
            { x: 1, z: 1, type: 'op', op: '+', val: 2, consumable: true },
            { x: 2, z: 1, type: 'bridge', cond: 'DIV. 5' }
        ]
    },
    {
        id: 6, chapter: 1, chapterName: 'Divisibilité',
        title: "Reculer pour Mieux Sauter",
        concept: "Soustraire 1 pour atteindre un multiple de 5",
        hint: "6 est juste au-dessus de 5 : passe au nord pour calculer 6 − 1 = 5.",
        startVal: 6, targetVal: 5,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 0, z: -1, type: 'op', op: 'none' },
            { x: 1, z: -1, type: 'op', op: '-', val: 1, consumable: true },
            { x: 2, z: -1, type: 'bridge', cond: 'DIV. 5' },
            { x: 2, z: 0, type: 'op', op: 'none' },
            { x: 3, z: 0, type: 'goal', targetVal: 5 },
            { x: 0, z: 1, type: 'op', op: 'none' },
            { x: 1, z: 1, type: 'op', op: '+', val: 1, consumable: true },
            { x: 2, z: 1, type: 'bridge', cond: 'DIV. 5' }
        ]
    },
    {
        id: 7, chapter: 1, chapterName: 'Divisibilité',
        title: "La Table de Trois",
        concept: "Former un multiple de 3 (3 et 6)",
        hint: "Au nord : 1 + 2 = 3, puis 3 + 3 = 6, qui est dans la table de 3 (DIV. 3).",
        startVal: 1, targetVal: 6,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 0, z: -1, type: 'op', op: 'none' },
            { x: 1, z: -1, type: 'op', op: '+', val: 2, consumable: true },
            { x: 2, z: -1, type: 'op', op: '+', val: 3, consumable: true },
            { x: 3, z: -1, type: 'bridge', cond: 'DIV. 3' },
            { x: 3, z: 0, type: 'goal', targetVal: 6 },
            { x: 0, z: 1, type: 'op', op: 'none' },
            { x: 1, z: 1, type: 'op', op: '+', val: 3, consumable: true },
            { x: 2, z: 1, type: 'op', op: '+', val: 1, consumable: true },
            { x: 3, z: 1, type: 'bridge', cond: 'DIV. 3' }
        ]
    },
    {
        id: 8, chapter: 1, chapterName: 'Divisibilité',
        title: "Le Double Simple",
        concept: "Doubler un nombre et vérifier la divisibilité par 4",
        hint: "Calcule 3 × 2 = 6 (pair), puis 6 + 2 = 8 (dans la table de 4).",
        startVal: 3, targetVal: 8,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 1, z: 0, type: 'op', op: '×', val: 2, consumable: true },
            { x: 2, z: 0, type: 'bridge', cond: 'PAIR' },
            { x: 3, z: 0, type: 'op', op: '+', val: 2, consumable: true },
            { x: 4, z: 0, type: 'bridge', cond: 'DIV. 4' },
            { x: 5, z: 0, type: 'goal', targetVal: 8 },
            { x: 2, z: -1, type: 'op', op: '+', val: 1, consumable: true },
            { x: 3, z: -1, type: 'bridge', cond: 'DIV. 4' }
        ]
    },
    {
        id: 9, chapter: 1, chapterName: 'Divisibilité',
        title: "Le Choix des Multiples",
        concept: "Choisir entre la voie DIV. 3 et la voie DIV. 5",
        hint: "Emprunte la voie nord (+ 2 puis + 3) pour obtenir 9, qui est divisible par 3.",
        startVal: 4, targetVal: 9,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 0, z: -1, type: 'op', op: '+', val: 2, consumable: true },
            { x: 1, z: -1, type: 'op', op: '+', val: 3, consumable: true },
            { x: 2, z: -1, type: 'bridge', cond: 'DIV. 3' },
            { x: 2, z: 0, type: 'op', op: 'none' },
            { x: 3, z: 0, type: 'goal', targetVal: 9 },
            { x: 0, z: 1, type: 'op', op: '+', val: 1, consumable: true },
            { x: 1, z: 1, type: 'bridge', cond: 'DIV. 5' },
            { x: 2, z: 1, type: 'op', op: '+', val: 2, consumable: true }
        ]
    },
    {
        id: 10, chapter: 1, chapterName: 'Divisibilité',
        title: "Petit ou Grand ?",
        concept: "Comparer à 10 et vérifier la divisibilité par 3",
        hint: "11 + 1 = 12 dépasse 10. Passe au nord pour faire 11 − 2 = 9 (< 10 et DIV. 3).",
        startVal: 11, targetVal: 9,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 0, z: -1, type: 'op', op: 'none' },
            { x: 1, z: -1, type: 'op', op: '-', val: 2, consumable: true },
            { x: 2, z: -1, type: 'bridge', cond: '< 10' },
            { x: 3, z: -1, type: 'bridge', cond: 'DIV. 3' },
            { x: 3, z: 0, type: 'goal', targetVal: 9 },
            { x: 0, z: 1, type: 'op', op: 'none' },
            { x: 1, z: 1, type: 'op', op: '+', val: 1, consumable: true },
            { x: 2, z: 1, type: 'bridge', cond: '< 10' }
        ]
    },
    {
        id: 11, chapter: 1, chapterName: 'Divisibilité',
        title: "L'Ordre des Opérations",
        concept: "Comparer (3 + 1) × 3 et (3 × 3) + 1",
        hint: "Au nord : 3 + 1 = 4, puis 4 × 3 = 12 (divisible par 4), alors qu'au sud 9 + 1 = 10.",
        startVal: 3, targetVal: 12,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 0, z: -1, type: 'op', op: 'none' },
            { x: 1, z: -1, type: 'op', op: '+', val: 1, consumable: true },
            { x: 2, z: -1, type: 'op', op: '×', val: 3, consumable: true },
            { x: 3, z: -1, type: 'bridge', cond: 'DIV. 4' },
            { x: 3, z: 0, type: 'goal', targetVal: 12 },
            { x: 0, z: 1, type: 'op', op: 'none' },
            { x: 1, z: 1, type: 'op', op: '×', val: 3, consumable: true },
            { x: 2, z: 1, type: 'op', op: '+', val: 1, consumable: true },
            { x: 3, z: 1, type: 'bridge', cond: 'DIV. 4' }
        ]
    },
    {
        id: 12, chapter: 1, chapterName: 'Divisibilité',
        title: "L'Échange de Parité",
        concept: "Passer d'un nombre impair à un nombre pair",
        hint: "5 est impair : avance tout droit, ajoute 3 pour obtenir 8, puis monte par le pont PAIR.",
        startVal: 5, targetVal: 8,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 1, z: 0, type: 'bridge', cond: 'IMPAIR' },
            { x: 2, z: 0, type: 'op', op: '+', val: 3, consumable: true },
            { x: 2, z: -1, type: 'bridge', cond: 'PAIR' },
            { x: 3, z: -1, type: 'op', op: 'none' },
            { x: 3, z: 0, type: 'goal', targetVal: 8 },
            { x: 0, z: 1, type: 'op', op: '+', val: 2, consumable: true },
            { x: 1, z: 1, type: 'op', op: '+', val: 2, consumable: true },
            { x: 2, z: 1, type: 'bridge', cond: 'PAIR' }
        ]
    },
    {
        id: 13, chapter: 1, chapterName: 'Divisibilité',
        title: "La Table de Cinq",
        concept: "Combiner les critères DIV. 3 et DIV. 5",
        hint: "Fais 1 + 2 = 3 (DIV. 3), puis 3 × 5 = 15 (DIV. 5).",
        startVal: 1, targetVal: 15,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 1, z: 0, type: 'op', op: '+', val: 2, consumable: true },
            { x: 2, z: 0, type: 'bridge', cond: 'DIV. 3' },
            { x: 3, z: 0, type: 'op', op: '×', val: 5, consumable: true },
            { x: 4, z: 0, type: 'bridge', cond: 'DIV. 5' },
            { x: 5, z: 0, type: 'goal', targetVal: 15 },
            { x: 1, z: 1, type: 'op', op: '+', val: 1, consumable: true },
            { x: 2, z: 1, type: 'bridge', cond: 'DIV. 3' }
        ]
    },
    {
        id: 14, chapter: 1, chapterName: 'Divisibilité',
        title: "Les Deux Ailes du Sanctuaire",
        concept: "Faire un petit détour pour préparer un multiple de 4",
        hint: "Aller tout droit donne 5 × 2 = 10 (bloqué par DIV. 4). Fais d'abord la boucle nord : 5 + 1 = 6, puis 6 × 2 = 12 !",
        startVal: 5, targetVal: 12,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 0, z: -1, type: 'bridge', cond: 'IMPAIR' },
            { x: 0, z: -2, type: 'op', op: '+', val: 1, consumable: true },
            { x: 1, z: -2, type: 'op', op: 'none' },
            { x: 1, z: -1, type: 'bridge', cond: 'PAIR' },
            { x: 1, z: 0, type: 'op', op: 'none' },
            { x: 2, z: 0, type: 'op', op: '×', val: 2, consumable: true },
            { x: 3, z: 0, type: 'bridge', cond: 'DIV. 4' },
            { x: 4, z: 0, type: 'goal', targetVal: 12 }
        ]
    },
    {
        id: 15, chapter: 1, chapterName: 'Divisibilité',
        title: "Le Pont Qui Se Referme",
        concept: "Changer de parité pour atteindre 10",
        hint: "5 est impair : franchis le pont IMPAIR, ajoute 5 pour obtenir 10, puis emprunte le pont PAIR.",
        startVal: 5, targetVal: 10,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 1, z: 0, type: 'bridge', cond: 'IMPAIR' },
            { x: 2, z: 0, type: 'op', op: '+', val: 5, consumable: true },
            { x: 2, z: -1, type: 'bridge', cond: 'PAIR' },
            { x: 3, z: -1, type: 'op', op: 'none' },
            { x: 3, z: 0, type: 'goal', targetVal: 10 },
            { x: 0, z: 1, type: 'op', op: '+', val: 2, consumable: true },
            { x: 1, z: 1, type: 'op', op: '+', val: 2, consumable: true },
            { x: 2, z: 1, type: 'bridge', cond: 'DIV. 3' }
        ]
    },
    {
        id: 16, chapter: 1, chapterName: 'Divisibilité',
        title: "La Double Divisibilité",
        concept: "Découvrir le critère de divisibilité par 9 avec 18",
        hint: "Fais 3 + 3 = 6 (pair), puis 6 × 3 = 18 : 1 + 8 = 9, donc 18 est divisible par 9 !",
        startVal: 3, targetVal: 18,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 1, z: 0, type: 'op', op: '+', val: 3, consumable: true },
            { x: 2, z: 0, type: 'bridge', cond: 'PAIR' },
            { x: 2, z: -1, type: 'op', op: '×', val: 3, consumable: true },
            { x: 3, z: -1, type: 'bridge', cond: 'DIV. 9' },
            { x: 4, z: -1, type: 'op', op: 'none' },
            { x: 4, z: 0, type: 'goal', targetVal: 18 },
            { x: 2, z: 1, type: 'op', op: '+', val: 4, consumable: true },
            { x: 3, z: 1, type: 'bridge', cond: 'DIV. 9' }
        ]
    },

    // --- CHAPITRE 2 : MULTIPLIER & DIVISER PAR 10, 100 (6 NIVEAUX) ---
    {
        id: 17, chapter: 2, chapterName: '×10 / ×100',
        title: "Saut de Virgule",
        concept: "Multiplier un décimal par 10",
        hint: "Multiplier 2,5 par 10 décale la virgule d'un rang vers la droite : on obtient l'entier 25.",
        startVal: 2.5, targetVal: 25,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 1, z: 0, type: 'op', op: '×', val: 10, consumable: true },
            { x: 2, z: 0, type: 'bridge', cond: 'ENTIER' },
            { x: 3, z: 0, type: 'goal', targetVal: 25 },
            { x: 0, z: 1, type: 'op', op: '+', val: 2.5, consumable: true },
            { x: 1, z: 1, type: 'bridge', cond: 'DIV. 3' }
        ]
    },
    {
        id: 18, chapter: 2, chapterName: '×10 / ×100',
        title: "Le Cap des Centièmes",
        concept: "Multiplier un décimal par 100",
        hint: "0,35 × 100 décale la virgule de 2 rangs vers la droite pour donner 35.",
        startVal: 0.35, targetVal: 35,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 1, z: 0, type: 'op', op: '×', val: 100, consumable: true },
            { x: 2, z: 0, type: 'bridge', cond: 'DIV. 5' },
            { x: 3, z: 0, type: 'goal', targetVal: 35 },
            { x: 0, z: -1, type: 'op', op: '×', val: 10, consumable: true },
            { x: 1, z: -1, type: 'bridge', cond: 'ENTIER' }
        ]
    },
    {
        id: 19, chapter: 2, chapterName: '×10 / ×100',
        title: "Le Plafond Strict",
        concept: "Comparer le produit par 10 ou 100",
        hint: "4,2 × 100 = 420 dépasse 50. Choisis × 10 pour obtenir 42 (< 50 et PAIR).",
        startVal: 4.2, targetVal: 42,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 1, z: 0, type: 'op', op: '×', val: 10, consumable: true },
            { x: 2, z: 0, type: 'bridge', cond: '< 50' },
            { x: 3, z: 0, type: 'bridge', cond: 'PAIR' },
            { x: 4, z: 0, type: 'goal', targetVal: 42 },
            { x: 0, z: 1, type: 'op', op: '×', val: 100, consumable: true },
            { x: 1, z: 1, type: 'bridge', cond: '< 50' }
        ]
    },
    {
        id: 20, chapter: 2, chapterName: '×10 / ×100',
        title: "L'Aller-Retour Décimal",
        concept: "Choisir entre ÷ 10 et ÷ 100",
        hint: "320 ÷ 10 = 32 reste trop grand pour le pont < 10. Passe au nord avec ÷ 100 (= 3,2), puis + 0,5 = 3,7.",
        startVal: 320, targetVal: 3.7,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 0, z: -1, type: 'op', op: 'none' },
            { x: 1, z: -1, type: 'op', op: '÷', val: 100, consumable: true },
            { x: 2, z: -1, type: 'bridge', cond: '< 10' },
            { x: 3, z: -1, type: 'op', op: '+', val: 0.5, consumable: true },
            { x: 3, z: 0, type: 'goal', targetVal: 3.7 },
            { x: 0, z: 1, type: 'op', op: 'none' },
            { x: 1, z: 1, type: 'op', op: '÷', val: 10, consumable: true },
            { x: 2, z: 1, type: 'bridge', cond: '< 10' }
        ]
    },
    {
        id: 21, chapter: 2, chapterName: '×10 / ×100',
        title: "Le Détour par Dix",
        concept: "Comparer (1,2 + 0,3) × 10 et 1,2 × 10 + 0,3",
        hint: "Au sud, 1,2 × 10 + 0,3 = 12,3 (non divisible par 5). Au nord, (1,2 + 0,3) × 10 = 1,5 × 10 = 15 !",
        startVal: 1.2, targetVal: 15,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 0, z: -1, type: 'op', op: 'none' },
            { x: 1, z: -1, type: 'op', op: '+', val: 0.3, consumable: true },
            { x: 2, z: -1, type: 'op', op: '×', val: 10, consumable: true },
            { x: 3, z: -1, type: 'bridge', cond: 'DIV. 5' },
            { x: 3, z: 0, type: 'goal', targetVal: 15 },
            { x: 0, z: 1, type: 'op', op: 'none' },
            { x: 1, z: 1, type: 'op', op: '×', val: 10, consumable: true },
            { x: 2, z: 1, type: 'op', op: '+', val: 0.3, consumable: true },
            { x: 3, z: 1, type: 'bridge', cond: 'DIV. 5' }
        ]
    },
    {
        id: 22, chapter: 2, chapterName: '×10 / ×100',
        title: "La Boucle des Dixièmes",
        concept: "Dalle gravée permanente [∞] & dixièmes",
        hint: "Fais 3 tours sur la boucle du haut pour passer sur la dalle permanente + 0,2 trois fois : 1,4 → 1,6 → 1,8 → 2.",
        startVal: 1.4, targetVal: 2,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 1, z: 0, type: 'op', op: '+', val: 0.2, consumable: false },
            { x: 1, z: -1, type: 'op', op: 'none' },
            { x: 0, z: -1, type: 'op', op: 'none' },
            { x: 2, z: 0, type: 'bridge', cond: 'ENTIER' },
            { x: 3, z: 0, type: 'goal', targetVal: 2 }
        ]
    },

    // --- CHAPITRE 3 : FRACTIONS & PARTAGES (6 NIVEAUX) ---
    {
        id: 23, chapter: 3, chapterName: 'Fractions',
        title: "Le Demi-Tour",
        concept: "Choisir entre + 1/2 et + 1/4",
        hint: "1/2 = 0,5 et 1/4 = 0,25. Depuis 1,5, choisis + 1/2 au nord pour obtenir l'entier pair 2.",
        startVal: 1.5, targetVal: 2,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 0, z: -1, type: 'op', op: 'none' },
            { x: 1, z: -1, type: 'op', op: '+', val: 0.5, dispVal: '1/2', consumable: true },
            { x: 2, z: -1, type: 'bridge', cond: 'PAIR' },
            { x: 2, z: 0, type: 'goal', targetVal: 2 },
            { x: 0, z: 1, type: 'op', op: 'none' },
            { x: 1, z: 1, type: 'op', op: '+', val: 0.25, dispVal: '1/4', consumable: true },
            { x: 2, z: 1, type: 'bridge', cond: 'ENTIER' }
        ]
    },
    {
        id: 24, chapter: 3, chapterName: 'Fractions',
        title: "Trois Quarts d'Heure",
        concept: "Écriture fractionnaire 3/4 = 0,75",
        hint: "3/4 vaut 0,75. Calcule 1,25 + 0,75 = 2 pour ouvrir le pont ENTIER.",
        startVal: 1.25, targetVal: 2,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 1, z: 0, type: 'op', op: '+', val: 0.75, dispVal: '3/4', consumable: true },
            { x: 2, z: 0, type: 'bridge', cond: 'ENTIER' },
            { x: 3, z: 0, type: 'goal', targetVal: 2 },
            { x: 0, z: 1, type: 'op', op: '+', val: 0.25, dispVal: '1/4', consumable: true },
            { x: 1, z: 1, type: 'bridge', cond: 'ENTIER' }
        ]
    },
    {
        id: 25, chapter: 3, chapterName: 'Fractions',
        title: "Le Pont des Demis et des Quarts",
        concept: "Combiner + 1/4 et + 1/2 pour former un entier",
        hint: "Un seul chemin ne suffit pas : prends d'abord + 1/4 au nord (= 1,5), puis fais le tour par le sud pour prendre aussi + 1/2 (= 2) !",
        startVal: 1.25, targetVal: 2,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 0, z: -1, type: 'op', op: '+', val: 0.25, dispVal: '1/4', consumable: true },
            { x: 1, z: -1, type: 'op', op: 'none' },
            { x: 1, z: 0, type: 'op', op: 'none' },
            { x: 1, z: 1, type: 'op', op: 'none' },
            { x: 0, z: 1, type: 'op', op: '+', val: 0.5, dispVal: '1/2', consumable: true },
            { x: 2, z: 0, type: 'bridge', cond: 'ENTIER' },
            { x: 3, z: 0, type: 'goal', targetVal: 2 }
        ]
    },
    {
        id: 26, chapter: 3, chapterName: 'Fractions',
        title: "Fraction d'une Quantité",
        concept: "Calculer les 3/4 d'un nombre",
        hint: "Pour prendre les 3/4 de 16 : divise 16 par 4 (= 4), puis multiplie par 3 (= 12).",
        startVal: 16, targetVal: 12,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 1, z: 0, type: 'op', op: '×', num: 3, den: 4, dispVal: '3/4', consumable: true },
            { x: 2, z: 0, type: 'bridge', cond: 'DIV. 3' },
            { x: 3, z: 0, type: 'goal', targetVal: 12 },
            { x: 0, z: -1, type: 'op', op: '÷', val: 4, consumable: true },
            { x: 1, z: -1, type: 'bridge', cond: 'DIV. 3' }
        ]
    },
    {
        id: 27, chapter: 3, chapterName: 'Fractions',
        title: "Les Deux Tiers",
        concept: "Comparer × 2/3 et ÷ 3",
        hint: "15 ÷ 3 = 5 est impair, mais les 2/3 de 15 valent (15 ÷ 3) × 2 = 10, qui est divisible par 5 ET pair !",
        startVal: 15, targetVal: 10,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 0, z: -1, type: 'op', op: 'none' },
            { x: 1, z: -1, type: 'op', op: '×', num: 2, den: 3, dispVal: '2/3', consumable: true },
            { x: 2, z: -1, type: 'bridge', cond: 'DIV. 5' },
            { x: 2, z: 0, type: 'bridge', cond: 'PAIR' },
            { x: 3, z: 0, type: 'goal', targetVal: 10 },
            { x: 0, z: 1, type: 'op', op: 'none' },
            { x: 1, z: 1, type: 'op', op: '÷', val: 3, consumable: true },
            { x: 2, z: 1, type: 'bridge', cond: 'DIV. 5' }
        ]
    },
    {
        id: 28, chapter: 3, chapterName: 'Fractions',
        title: "Dixièmes et Centièmes",
        concept: "Fractions décimales 7/10 et 5/100",
        hint: "Au nord : 0,25 + 7/10 (= 0,7) = 0,95, puis + 5/100 (= 0,05) = 1.",
        startVal: 0.25, targetVal: 1,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 0, z: -1, type: 'op', op: 'none' },
            { x: 1, z: -1, type: 'op', op: '+', val: 0.7, dispVal: '7/10', consumable: true },
            { x: 2, z: -1, type: 'op', op: '+', val: 0.05, dispVal: '5/100', consumable: true },
            { x: 2, z: 0, type: 'bridge', cond: 'IMPAIR' },
            { x: 3, z: 0, type: 'goal', targetVal: 1 },
            { x: 0, z: 1, type: 'op', op: 'none' },
            { x: 1, z: 1, type: 'op', op: '+', val: 0.5, dispVal: '1/2', consumable: true },
            { x: 2, z: 1, type: 'op', op: '+', val: 0.05, dispVal: '5/100', consumable: true }
        ]
    },

    // --- CHAPITRE 4 : INTERCALER & ENCADRER LES DÉCIMAUX (6 NIVEAUX) ---
    {
        id: 29, chapter: 4, chapterName: 'Encadrer',
        title: "Entre Deux Entiers",
        concept: "Encadrement strict 3 < x < 4",
        hint: "Au sud, 2,8 + 1,2 = 4 (qui n'est pas strictement inférieur à 4). Passe au nord : 2,8 + 0,6 = 3,4.",
        startVal: 2.8, targetVal: 3.4,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 0, z: -1, type: 'op', op: 'none' },
            { x: 1, z: -1, type: 'op', op: '+', val: 0.6, consumable: true },
            { x: 2, z: -1, type: 'bridge', cond: '3 < x < 4' },
            { x: 2, z: 0, type: 'goal', targetVal: 3.4 },
            { x: 0, z: 1, type: 'op', op: 'none' },
            { x: 1, z: 1, type: 'op', op: '+', val: 1.2, consumable: true },
            { x: 2, z: 1, type: 'bridge', cond: '3 < x < 4' }
        ]
    },
    {
        id: 30, chapter: 4, chapterName: 'Encadrer',
        title: "Intercaler au Centième",
        concept: "Intercaler entre 2,4 et 2,5",
        hint: "2,4 = 2,40 et 2,5 = 2,50. Ajoute 0,08 pour obtenir 2,48.",
        startVal: 2.4, targetVal: 2.48,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 1, z: 0, type: 'op', op: '+', val: 0.08, consumable: true },
            { x: 2, z: 0, type: 'bridge', cond: '2,4 < x < 2,5' },
            { x: 3, z: 0, type: 'goal', targetVal: 2.48 },
            { x: 0, z: -1, type: 'op', op: '+', val: 0.1, consumable: true },
            { x: 1, z: -1, type: 'bridge', cond: '2,4 < x < 2,5' }
        ]
    },
    {
        id: 31, chapter: 4, chapterName: 'Encadrer',
        title: "Le Sas de Précision",
        concept: "Encadrement fin au centième",
        hint: "Ajoute 0,07 à 5,2 (= 5,20) pour atteindre 5,27, compris entre 5,25 et 5,29.",
        startVal: 5.2, targetVal: 5.27,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 1, z: 0, type: 'op', op: '+', val: 0.07, consumable: true },
            { x: 2, z: 0, type: 'bridge', cond: '5,25 < x < 5,29' },
            { x: 3, z: 0, type: 'bridge', cond: 'DÉCIMAL' },
            { x: 4, z: 0, type: 'goal', targetVal: 5.27 },
            { x: 0, z: 1, type: 'op', op: '+', val: 0.1, consumable: true },
            { x: 1, z: 1, type: 'bridge', cond: '5,25 < x < 5,29' }
        ]
    },
    {
        id: 32, chapter: 4, chapterName: 'Encadrer',
        title: "Le Double Encadrement",
        concept: "Viser entre 3,6 et 3,7 en deux étapes",
        hint: "Au sud, 3,1 + 0,6 + 0,05 = 3,75 (trop grand !). Au nord, 3,1 + 0,5 + 0,05 = 3,65.",
        startVal: 3.1, targetVal: 3.65,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 0, z: -1, type: 'op', op: 'none' },
            { x: 1, z: -1, type: 'op', op: '+', val: 0.5, consumable: true },
            { x: 2, z: -1, type: 'op', op: '+', val: 0.05, consumable: true },
            { x: 3, z: -1, type: 'bridge', cond: '3,6 < x < 3,7' },
            { x: 3, z: 0, type: 'goal', targetVal: 3.65 },
            { x: 0, z: 1, type: 'op', op: 'none' },
            { x: 1, z: 1, type: 'op', op: '+', val: 0.6, consumable: true },
            { x: 2, z: 1, type: 'op', op: '+', val: 0.05, consumable: true },
            { x: 3, z: 1, type: 'bridge', cond: '3,6 < x < 3,7' }
        ]
    },
    {
        id: 33, chapter: 4, chapterName: 'Encadrer',
        title: "Le Crible des Millièmes",
        concept: "Intercaler au millième entre 1,01 et 1,02",
        hint: "1,01 = 1,010. Ajoute 0,005 pour obtenir 1,015.",
        startVal: 1.01, targetVal: 1.015,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 1, z: 0, type: 'op', op: '+', val: 0.005, consumable: true },
            { x: 2, z: 0, type: 'bridge', cond: '1,01 < x < 1,02' },
            { x: 3, z: 0, type: 'goal', targetVal: 1.015 },
            { x: 0, z: -1, type: 'op', op: '+', val: 0.01, consumable: true },
            { x: 1, z: -1, type: 'bridge', cond: '1,01 < x < 1,02' }
        ]
    },
    {
        id: 34, chapter: 4, chapterName: 'Encadrer',
        title: "L'Échelle des Valeurs",
        concept: "Encadrement puis multiplication par 10",
        hint: "8,75 est déjà entre 8,7 et 8,8 ! Traverse le premier pont puis multiplie par 10.",
        startVal: 8.75, targetVal: 87.5,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 1, z: 0, type: 'bridge', cond: '8,7 < x < 8,8' },
            { x: 2, z: 0, type: 'op', op: '×', val: 10, consumable: true },
            { x: 3, z: 0, type: 'bridge', cond: '> 80' },
            { x: 4, z: 0, type: 'goal', targetVal: 87.5 }
        ]
    },

    // --- CHAPITRE 5 : ENGRENAGES & CYCLES PERMANENTS [∞] (6 NIVEAUX) ---
    {
        id: 35, chapter: 5, chapterName: 'Cycles [∞]',
        title: "L'Engrenage Infini",
        concept: "Itérer une addition permanente",
        hint: "Passe 3 fois sur la dalle permanente + 4 en tournant sur l'anneau nord : 3 → 7 → 11 → 15.",
        startVal: 3, targetVal: 15,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 1, z: 0, type: 'op', op: '+', val: 4, consumable: false },
            { x: 1, z: -1, type: 'op', op: 'none' },
            { x: 0, z: -1, type: 'op', op: 'none' },
            { x: 2, z: 0, type: 'bridge', cond: 'DIV. 5' },
            { x: 3, z: 0, type: 'goal', targetVal: 15 }
        ]
    },
    {
        id: 36, chapter: 5, chapterName: 'Cycles [∞]',
        title: "Le Balancier Pair-Impair",
        concept: "Alternance de parité & multiples",
        hint: "6 est pair → passe le pont PAIR, ajoute 3 (= 9, impair), monte par IMPAIR, puis × 2 = 18 (DIV. 9).",
        startVal: 6, targetVal: 18,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 1, z: 0, type: 'bridge', cond: 'PAIR' },
            { x: 2, z: 0, type: 'op', op: '+', val: 3, consumable: true },
            { x: 2, z: -1, type: 'bridge', cond: 'IMPAIR' },
            { x: 3, z: -1, type: 'op', op: '×', val: 2, consumable: true },
            { x: 4, z: -1, type: 'bridge', cond: 'DIV. 9' },
            { x: 4, z: 0, type: 'goal', targetVal: 18 }
        ]
    },
    {
        id: 37, chapter: 5, chapterName: 'Cycles [∞]',
        title: "La Double Écluse",
        concept: "Enchaînement de multiples de 5 et 3",
        hint: "10 → + 5 = 15 (DIV. 3) → + 5 = 20 → + 5 = 25.",
        startVal: 10, targetVal: 25,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 1, z: 0, type: 'bridge', cond: 'DIV. 5' },
            { x: 2, z: 0, type: 'op', op: '+', val: 5, consumable: false },
            { x: 2, z: -1, type: 'bridge', cond: 'DIV. 3' },
            { x: 3, z: -1, type: 'op', op: '+', val: 5, consumable: false },
            { x: 3, z: 0, type: 'op', op: '+', val: 5, consumable: false },
            { x: 4, z: 0, type: 'goal', targetVal: 25 }
        ]
    },
    {
        id: 38, chapter: 5, chapterName: 'Cycles [∞]',
        title: "Le Compas des Quarts",
        concept: "Addition répétée de 1/4 = 0,25",
        hint: "Fais 3 tours sur la boucle pour ajouter 1/4 trois fois : 1,25 → 1,5 → 1,75 → 2.",
        startVal: 1.25, targetVal: 2,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 1, z: 0, type: 'op', op: '+', val: 0.25, dispVal: '1/4', consumable: false },
            { x: 1, z: -1, type: 'op', op: 'none' },
            { x: 0, z: -1, type: 'op', op: 'none' },
            { x: 2, z: 0, type: 'bridge', cond: 'PAIR' },
            { x: 3, z: 0, type: 'goal', targetVal: 2 }
        ]
    },
    {
        id: 39, chapter: 5, chapterName: 'Cycles [∞]',
        title: "Le Choix des Deux Boucles",
        concept: "Comparer une boucle + 2 et une boucle + 3",
        hint: "Depuis 4, ajouter 2 donne toujours un nombre pair. Emprunte la boucle sud (+ 3) trois fois : 4 → 7 → 10 → 13 (IMPAIR) !",
        startVal: 4, targetVal: 13,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 0, z: -1, type: 'op', op: '+', val: 2, consumable: false },
            { x: 1, z: -1, type: 'op', op: 'none' },
            { x: 1, z: 0, type: 'op', op: 'none' },
            { x: 0, z: 1, type: 'op', op: '+', val: 3, consumable: false },
            { x: 1, z: 1, type: 'op', op: 'none' },
            { x: 2, z: 0, type: 'bridge', cond: 'IMPAIR' },
            { x: 3, z: 0, type: 'goal', targetVal: 13 }
        ]
    },
    {
        id: 40, chapter: 5, chapterName: 'Cycles [∞]',
        title: "L'Horloge de Sixième",
        concept: "Multiples communs de 3, 4 et 5",
        hint: "4 × 5 = 20 (divisible par 4), puis + 10 = 30 (divisible par 3 et par 5).",
        startVal: 4, targetVal: 30,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 1, z: 0, type: 'op', op: '×', val: 5, consumable: true },
            { x: 2, z: 0, type: 'bridge', cond: 'DIV. 4' },
            { x: 2, z: -1, type: 'op', op: '+', val: 10, consumable: true },
            { x: 3, z: -1, type: 'bridge', cond: 'DIV. 3' },
            { x: 4, z: -1, type: 'bridge', cond: 'DIV. 5' },
            { x: 4, z: 0, type: 'goal', targetVal: 30 }
        ]
    },

    // --- CHAPITRE 6 : LES SANCTUAIRES D'ARCHIMÈDE (MAÎTRISE - 6 NIVEAUX) ---
    {
        id: 41, chapter: 6, chapterName: 'Maîtrise',
        title: "Le Carrefour des Multiples",
        concept: "Changement de parité en aile fermée",
        hint: "Monte par IMPAIR (5), prends + 7 (= 12), redescends par PAIR, puis × 3 = 36 (DIV. 9).",
        startVal: 5, targetVal: 36,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 0, z: -1, type: 'bridge', cond: 'IMPAIR' },
            { x: 0, z: -2, type: 'op', op: '+', val: 7, consumable: true },
            { x: 1, z: -2, type: 'op', op: 'none' },
            { x: 1, z: -1, type: 'bridge', cond: 'PAIR' },
            { x: 1, z: 0, type: 'op', op: '×', val: 3, consumable: true },
            { x: 2, z: 0, type: 'bridge', cond: 'DIV. 9' },
            { x: 3, z: 0, type: 'goal', targetVal: 36 }
        ]
    },
    {
        id: 42, chapter: 6, chapterName: 'Maîtrise',
        title: "Le Théorème des Pourcentages",
        concept: "Réduction de 25 % (le quart)",
        hint: "25 % de 40 vaut le quart de 40, soit 10. En retranchant 10, on obtient 30.",
        startVal: 40, targetVal: 30,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 1, z: 0, type: 'op', op: '-%', val: 25, consumable: true },
            { x: 2, z: 0, type: 'bridge', cond: 'DIV. 3' },
            { x: 3, z: 0, type: 'bridge', cond: 'DIV. 5' },
            { x: 4, z: 0, type: 'goal', targetVal: 30 },
            { x: 0, z: 1, type: 'op', op: '+%', val: 20, consumable: true }
        ]
    },
    {
        id: 43, chapter: 6, chapterName: 'Maîtrise',
        title: "L'Énigme du Centième",
        concept: "Multiplication par 100 & fraction 1/2",
        hint: "0,45 × 100 = 45 (divisible par 9), puis ajoute 1/2 (= 0,5) pour atteindre 45,5.",
        startVal: 0.45, targetVal: 45.5,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 1, z: 0, type: 'op', op: '×', val: 100, consumable: true },
            { x: 2, z: 0, type: 'bridge', cond: 'DIV. 9' },
            { x: 3, z: 0, type: 'op', op: '+', val: 0.5, dispVal: '1/2', consumable: true },
            { x: 4, z: 0, type: 'goal', targetVal: 45.5 }
        ]
    },
    {
        id: 44, chapter: 6, chapterName: 'Maîtrise',
        title: "La Balance d'Euclide",
        concept: "Fraction 3/4 & divisibilité par 9",
        hint: "Les 3/4 de 24 : (24 ÷ 4) × 3 = 6 × 3 = 18 (PAIR et DIV. 9).",
        startVal: 24, targetVal: 18,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 1, z: 0, type: 'op', op: '×', num: 3, den: 4, dispVal: '3/4', consumable: true },
            { x: 2, z: 0, type: 'bridge', cond: 'PAIR' },
            { x: 3, z: 0, type: 'bridge', cond: 'DIV. 9' },
            { x: 4, z: 0, type: 'goal', targetVal: 18 }
        ]
    },
    {
        id: 45, chapter: 6, chapterName: 'Maîtrise',
        title: "La Double Fraction",
        concept: "Choisir entre × 3/4 et × 1/2 + 5",
        hint: "Les deux chemins donnent 15, mais seul le chemin nord (20 × 3/4 = 15) passe par les ponts DIV. 5 et DIV. 3 !",
        startVal: 20, targetVal: 15,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 0, z: -1, type: 'op', op: 'none' },
            { x: 1, z: -1, type: 'op', op: '×', num: 3, den: 4, dispVal: '3/4', consumable: true },
            { x: 2, z: -1, type: 'bridge', cond: 'DIV. 5' },
            { x: 3, z: -1, type: 'bridge', cond: 'DIV. 3' },
            { x: 3, z: 0, type: 'goal', targetVal: 15 },
            { x: 0, z: 1, type: 'op', op: 'none' },
            { x: 1, z: 1, type: 'op', op: '×', num: 1, den: 2, dispVal: '1/2', consumable: true },
            { x: 2, z: 1, type: 'op', op: '+', val: 5, consumable: true },
            { x: 3, z: 1, type: 'bridge', cond: 'DIV. 9' }
        ]
    },
    {
        id: 46, chapter: 6, chapterName: 'Maîtrise',
        title: "Le Sanctuaire d'Archimède",
        concept: "Synthèse : ×10, +20 % et fraction 5/2",
        hint: "1,5 × 10 = 15 → + 20 % (+ 3) = 18 (DIV. 9) → × 5/2 (= 45, DIV. 5).",
        startVal: 1.5, targetVal: 45,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 1, z: 0, type: 'op', op: '×', val: 10, consumable: true },
            { x: 2, z: 0, type: 'bridge', cond: 'IMPAIR' },
            { x: 2, z: -1, type: 'op', op: '+%', val: 20, consumable: true },
            { x: 3, z: -1, type: 'bridge', cond: 'DIV. 9' },
            { x: 3, z: 0, type: 'op', op: '×', num: 5, den: 2, dispVal: '5/2', consumable: true },
            { x: 4, z: 0, type: 'bridge', cond: 'DIV. 5' },
            { x: 5, z: 0, type: 'goal', targetVal: 45 }
        ]
    },

    // --- CHAPITRE 7 : CHEMINS MULTIPLES & DÉPLACEMENTS LIMITÉS (10 NIVEAUX) ---
    {
        id: 47, chapter: 7, chapterName: 'Chemins & Limite',
        title: "Les Deux Routes du Pont",
        concept: "Deux chemins valides vers le portail",
        hint: "Deux routes mènent à 12 : au nord 4 + 2 = 6 puis 6 × 2 = 12, ou au sud directement 4 × 3 = 12 !",
        startVal: 4, targetVal: 12,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 0, z: -1, type: 'op', op: '+', val: 2, consumable: true },
            { x: 1, z: -1, type: 'bridge', cond: 'PAIR' },
            { x: 2, z: -1, type: 'op', op: '×', val: 2, consumable: true },
            { x: 0, z: 1, type: 'op', op: '×', val: 3, consumable: true },
            { x: 1, z: 1, type: 'bridge', cond: 'DIV. 3' },
            { x: 2, z: 1, type: 'op', op: 'none' },
            { x: 2, z: 0, type: 'bridge', cond: 'DIV. 4' },
            { x: 3, z: 0, type: 'goal', targetVal: 12 }
        ]
    },
    {
        id: 48, chapter: 7, chapterName: 'Chemins & Limite',
        title: "Le Raccourci Calculé",
        concept: "3 chemins • Limite stricte de 4 coups",
        maxMoves: 4,
        hint: "Le chemin sud donne aussi 15 mais en 6 coups ! Anticipe le chemin nord en 4 coups : 3 × 5 = 15.",
        startVal: 3, targetVal: 15,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 0, z: -1, type: 'op', op: '×', val: 5, consumable: true },
            { x: 1, z: -1, type: 'bridge', cond: 'DIV. 5' },
            { x: 2, z: -1, type: 'bridge', cond: 'DIV. 3' },
            { x: 1, z: 0, type: 'op', op: '+', val: 7, consumable: true },
            { x: 2, z: 0, type: 'goal', targetVal: 15 },
            { x: 0, z: 1, type: 'op', op: '+', val: 2, consumable: true },
            { x: 1, z: 1, type: 'op', op: '+', val: 5, consumable: true },
            { x: 2, z: 1, type: 'op', op: '+', val: 5, consumable: true },
            { x: 3, z: 1, type: 'bridge', cond: 'DIV. 5' },
            { x: 3, z: 0, type: 'op', op: 'none' }
        ]
    },
    {
        id: 49, chapter: 7, chapterName: 'Chemins & Limite',
        title: "Anticiper la Virgule",
        concept: "3 chemins • Limite stricte de 4 coups",
        maxMoves: 4,
        hint: "Au sud 2,5 + 2,5 puis × 5 donne 25 en 6 coups (trop long). Passe au nord : 2,5 × 10 = 25 en 4 coups !",
        startVal: 2.5, targetVal: 25,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 0, z: -1, type: 'op', op: '×', val: 10, consumable: true },
            { x: 1, z: -1, type: 'bridge', cond: 'ENTIER' },
            { x: 2, z: -1, type: 'bridge', cond: 'DIV. 5' },
            { x: 1, z: 0, type: 'op', op: '×', val: 100, consumable: true },
            { x: 2, z: 0, type: 'goal', targetVal: 25 },
            { x: 0, z: 1, type: 'op', op: '+', val: 2.5, consumable: true },
            { x: 1, z: 1, type: 'op', op: '×', val: 5, consumable: true },
            { x: 2, z: 1, type: 'bridge', cond: 'ENTIER' },
            { x: 3, z: 1, type: 'bridge', cond: 'DIV. 5' },
            { x: 3, z: 0, type: 'op', op: 'none' }
        ]
    },
    {
        id: 50, chapter: 7, chapterName: 'Chemins & Limite',
        title: "Les Trois Passages",
        concept: "Deux chemins gagnants en 5 coups max",
        maxMoves: 5,
        hint: "Au nord (6 + 3 = 9 puis × 2 = 18) comme au sud (6 × 3 = 18), tu atteins 18 en 5 coups pile !",
        startVal: 6, targetVal: 18,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 0, z: -1, type: 'op', op: '+', val: 3, consumable: true },
            { x: 1, z: -1, type: 'bridge', cond: 'DIV. 9' },
            { x: 2, z: -1, type: 'op', op: '×', val: 2, consumable: true },
            { x: 1, z: 0, type: 'op', op: '+', val: 6, consumable: true },
            { x: 2, z: 0, type: 'bridge', cond: 'PAIR' },
            { x: 3, z: 0, type: 'goal', targetVal: 18 },
            { x: 0, z: 1, type: 'op', op: '×', val: 3, consumable: true },
            { x: 1, z: 1, type: 'bridge', cond: 'DIV. 9' },
            { x: 2, z: 1, type: 'op', op: 'none' }
        ]
    },
    {
        id: 51, chapter: 7, chapterName: 'Chemins & Limite',
        title: "La Boucle Comptée",
        concept: "Cycle permanent [∞] limité à 7 coups",
        maxMoves: 7,
        hint: "Pas de tour superflu ! Passe 2 fois sur + 3 : 5 → 8 → 11, puis sors par IMPAIR en 7 coups exacts.",
        startVal: 5, targetVal: 11,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 1, z: 0, type: 'op', op: '+', val: 3, consumable: false },
            { x: 1, z: -1, type: 'op', op: 'none' },
            { x: 0, z: -1, type: 'op', op: 'none' },
            { x: 2, z: 0, type: 'bridge', cond: 'IMPAIR' },
            { x: 3, z: 0, type: 'goal', targetVal: 11 },
            { x: 0, z: 1, type: 'op', op: '+', val: 2, consumable: true },
            { x: 1, z: 1, type: 'op', op: '+', val: 2, consumable: true },
            { x: 2, z: 1, type: 'bridge', cond: 'IMPAIR' }
        ]
    },
    {
        id: 52, chapter: 7, chapterName: 'Chemins & Limite',
        title: "Partage en Trois Routes",
        concept: "Fractions • Limite stricte de 4 coups",
        maxMoves: 4,
        hint: "Au sud 20 ÷ 2 + 5 = 15 prend 6 coups. Prends le raccourci nord : 20 × 3/4 = 15 en 4 coups !",
        startVal: 20, targetVal: 15,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 0, z: -1, type: 'op', op: '×', num: 3, den: 4, dispVal: '3/4', consumable: true },
            { x: 1, z: -1, type: 'bridge', cond: 'DIV. 5' },
            { x: 2, z: -1, type: 'bridge', cond: 'IMPAIR' },
            { x: 1, z: 0, type: 'op', op: '-%', val: 20, consumable: true },
            { x: 2, z: 0, type: 'goal', targetVal: 15 },
            { x: 0, z: 1, type: 'op', op: '÷', val: 2, consumable: true },
            { x: 1, z: 1, type: 'op', op: '+', val: 5, consumable: true },
            { x: 2, z: 1, type: 'bridge', cond: 'DIV. 5' },
            { x: 3, z: 1, type: 'bridge', cond: 'IMPAIR' },
            { x: 3, z: 0, type: 'op', op: 'none' }
        ]
    },
    {
        id: 53, chapter: 7, chapterName: 'Chemins & Limite',
        title: "Le Crible à Deux Chemins",
        concept: "Intercalation décimale • 4 coups max",
        maxMoves: 4,
        hint: "Au sud + 0,03 puis + 0,03 prend 6 coups. Choisis le chemin nord (+ 0,06 = 4,26) en 4 coups !",
        startVal: 4.2, targetVal: 4.26,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 0, z: -1, type: 'op', op: '+', val: 0.06, consumable: true },
            { x: 1, z: -1, type: 'bridge', cond: '4,2 < x < 4,3' },
            { x: 2, z: -1, type: 'bridge', cond: 'DÉCIMAL' },
            { x: 1, z: 0, type: 'op', op: '+', val: 0.1, consumable: true },
            { x: 2, z: 0, type: 'goal', targetVal: 4.26 },
            { x: 0, z: 1, type: 'op', op: '+', val: 0.03, consumable: true },
            { x: 1, z: 1, type: 'op', op: '+', val: 0.03, consumable: true },
            { x: 2, z: 1, type: 'bridge', cond: '4,2 < x < 4,3' },
            { x: 3, z: 1, type: 'bridge', cond: 'DÉCIMAL' },
            { x: 3, z: 0, type: 'op', op: 'none' }
        ]
    },
    {
        id: 54, chapter: 7, chapterName: 'Chemins & Limite',
        title: "Détour Obligatoire sous Contrainte",
        concept: "Boucle de préparation • 7 coups max",
        maxMoves: 7,
        hint: "4 × 2 = 8 est trop petit pour le pont > 10. Fais la boucle nord (+ 3 = 7) puis × 2 = 14 en 7 coups !",
        startVal: 4, targetVal: 14,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 0, z: -1, type: 'bridge', cond: 'PAIR' },
            { x: 0, z: -2, type: 'op', op: '+', val: 3, consumable: true },
            { x: 1, z: -2, type: 'op', op: 'none' },
            { x: 1, z: -1, type: 'bridge', cond: 'IMPAIR' },
            { x: 1, z: 0, type: 'op', op: '×', val: 2, consumable: true },
            { x: 2, z: 0, type: 'bridge', cond: '> 10' },
            { x: 3, z: 0, type: 'goal', targetVal: 14 },
            { x: 0, z: 1, type: 'op', op: '+', val: 1, consumable: true },
            { x: 1, z: 1, type: 'op', op: 'none' }
        ]
    },
    {
        id: 55, chapter: 7, chapterName: 'Chemins & Limite',
        title: "Le Double Pont d'Archimède",
        concept: "Fraction 3/4 ou Réduction 25 % • 5 coups max",
        maxMoves: 5,
        hint: "Les deux chemins donnent 9 en 5 coups : au nord 12 × 3/4 = 9, ou au sud 12 − 25 % = 9 !",
        startVal: 12, targetVal: 9,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 0, z: -1, type: 'op', op: '×', num: 3, den: 4, dispVal: '3/4', consumable: true },
            { x: 1, z: -1, type: 'bridge', cond: 'DIV. 9' },
            { x: 2, z: -1, type: 'bridge', cond: 'IMPAIR' },
            { x: 3, z: -1, type: 'op', op: 'none' },
            { x: 1, z: 0, type: 'op', op: '÷', val: 2, consumable: true },
            { x: 2, z: 0, type: 'bridge', cond: 'DIV. 3' },
            { x: 3, z: 0, type: 'goal', targetVal: 9 },
            { x: 0, z: 1, type: 'op', op: '-%', val: 25, consumable: true },
            { x: 1, z: 1, type: 'bridge', cond: 'DIV. 3' },
            { x: 2, z: 1, type: 'bridge', cond: 'IMPAIR' },
            { x: 3, z: 1, type: 'op', op: 'none' }
        ]
    },
    {
        id: 56, chapter: 7, chapterName: 'Chemins & Limite',
        title: "Le Grand Carrefour Final",
        concept: "Deux itinéraires d'élite • 6 coups max",
        maxMoves: 6,
        hint: "Deux chemins gagnent en 6 coups : au nord 2,5 × 10 = 25 puis + 20 % = 30 ; au sud 2,5 + 1/2 = 3 puis × 10 = 30 !",
        startVal: 2.5, targetVal: 30,
        tiles: [
            { x: 0, z: 0, type: 'start' },
            { x: 0, z: -1, type: 'op', op: '×', val: 10, consumable: true },
            { x: 1, z: -1, type: 'bridge', cond: 'DIV. 5' },
            { x: 2, z: -1, type: 'op', op: '+%', val: 20, consumable: true },
            { x: 3, z: -1, type: 'bridge', cond: 'DIV. 3' },
            { x: 4, z: -1, type: 'bridge', cond: 'PAIR' },
            { x: 1, z: 0, type: 'op', op: '×', val: 10, consumable: true },
            { x: 2, z: 0, type: 'op', op: '+', val: 2, consumable: true },
            { x: 3, z: 0, type: 'bridge', cond: 'DIV. 9' },
            { x: 4, z: 0, type: 'goal', targetVal: 30 },
            { x: 0, z: 1, type: 'op', op: '+', val: 0.5, dispVal: '1/2', consumable: true },
            { x: 1, z: 1, type: 'bridge', cond: 'DIV. 3' },
            { x: 2, z: 1, type: 'op', op: '×', val: 10, consumable: true },
            { x: 3, z: 1, type: 'bridge', cond: 'DIV. 5' },
            { x: 4, z: 1, type: 'bridge', cond: 'PAIR' }
        ]
    }
];

/**
 * ========================================================================
 * 4. SOLVEUR BFS PAR MASQUE BINAIRE & GÉNÉRATEUR DE DÉFI INFINI
 * ========================================================================
 */
function solveLevelBFS(level, customStartState = null, maxAllowedMoves = Infinity) {
    const tileMap = new Map();
    const consumableIndexMap = new Map();
    let consumableCount = 0;

    level.tiles.forEach(t => {
        const key = `${t.x},${t.z}`;
        tileMap.set(key, t);
        if (t.type === 'op' && t.op !== 'none' && t.consumable) {
            consumableIndexMap.set(key, consumableCount++);
        }
    });

    const startTile = level.tiles.find(t => t.type === 'start');
    const goalTile = level.tiles.find(t => t.type === 'goal');
    if (!startTile || !goalTile) return { solvable: false, minMoves: -1, nextMove: null };

    const initX = customStartState ? customStartState.x : startTile.x;
    const initZ = customStartState ? customStartState.z : startTile.z;
    const initVal = customStartState ? customStartState.fixedVal : toFixedMath(level.startVal);
    const initMask = customStartState ? customStartState.usedMask : 0;
    const targetFixed = toFixedMath(goalTile.targetVal);

    if (initX === goalTile.x && initZ === goalTile.z && initVal === targetFixed) {
        return { solvable: true, minMoves: 0, nextMove: null };
    }
    if (maxAllowedMoves <= 0) {
        return { solvable: false, minMoves: -1, nextMove: null };
    }

    const queue = [{ x: initX, z: initZ, val: initVal, mask: initMask, moves: 0, firstStep: null }];
    const visited = new Set([`${initX},${initZ},${initVal},${initMask}`]);
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    let iterations = 0;

    while (queue.length > 0 && iterations < 22000) {
        iterations++;
        const cur = queue.shift();
        if (cur.moves >= maxAllowedMoves) continue;

        for (const [dx, dz] of dirs) {
            const nx = cur.x + dx;
            const nz = cur.z + dz;
            const nKey = `${nx},${nz}`;
            const tile = tileMap.get(nKey);
            if (!tile) continue;

            let nextVal = cur.val;
            let nextMask = cur.mask;

            if (tile.type === 'bridge') {
                if (!checkBridgeCondition(cur.val, tile.cond)) continue;
            } else if (tile.type === 'op' && tile.op !== 'none') {
                const cIdx = consumableIndexMap.get(nKey);
                const alreadyUsed = cIdx !== undefined && ((cur.mask >> cIdx) & 1) === 1;
                if (!alreadyUsed) {
                    const res = computeTileOperation(cur.val, tile);
                    if (!res.valid) continue;
                    nextVal = res.newValue;
                    if (cIdx !== undefined) {
                        nextMask = cur.mask | (1 << cIdx);
                    }
                }
            } else if (tile.type === 'goal') {
                if (cur.val !== targetFixed) continue;
            }

            const firstStep = cur.firstStep || { x: nx, z: nz };
            if (tile.type === 'goal' && nextVal === targetFixed) {
                return { solvable: true, minMoves: cur.moves + 1, nextMove: firstStep };
            }

            const stateKey = `${nx},${nz},${nextVal},${nextMask}`;
            if (!visited.has(stateKey)) {
                visited.add(stateKey);
                queue.push({
                    x: nx,
                    z: nz,
                    val: nextVal,
                    mask: nextMask,
                    moves: cur.moves + 1,
                    firstStep
                });
            }
        }
    }

    return { solvable: false, minMoves: -1, nextMove: null };
}

export function generateValidatedEndlessLevel(theme = 'all', difficulty = 1, stageNum = 1) {
    const themes = ['div', 'dec', 'frac'];
    // Une LISTE de thèmes cochés (remarque 145) s'alterne comme « all ».
    const tour = Array.isArray(theme) && theme.length ? theme : (theme === 'all' ? themes : [theme]);
    const chosenTheme = tour[(stageNum - 1) % tour.length];

    for (let attempt = 0; attempt < 30; attempt++) {
        let startVal = 4;
        let op1 = { op: '+', val: 6, consumable: true };
        let op2 = { op: '×', val: 2, consumable: true };
        let bridge1 = 'PAIR';
        let bridge2 = 'DIV. 5';
        let subtitle = 'Défi Mixte 6ème';

        if (chosenTheme === 'div') {
            subtitle = 'Divisibilité & Multiples';
            const bases = [3, 4, 5, 7, 8];
            startVal = bases[Math.floor(Math.random() * bases.length)];
            const adds = [2, 4, 5, 7, 8];
            const a = adds[Math.floor(Math.random() * adds.length)];
            const mid = startVal + a;
            op1 = { op: '+', val: a, consumable: true };
            bridge1 = mid % 2 === 0 ? 'PAIR' : 'IMPAIR';
            const mults = [3, 5];
            const m = mults[Math.floor(Math.random() * mults.length)];
            op2 = { op: '×', val: m, consumable: true };
            bridge2 = m === 3 ? 'DIV. 3' : 'DIV. 5';
        } else if (chosenTheme === 'dec') {
            subtitle = 'Décimaux & ×10 / ×100';
            const decs = [1.5, 2.4, 3.5, 4.2, 0.75, 1.25];
            startVal = decs[Math.floor(Math.random() * decs.length)];
            const factor = (startVal * 10) % 1 === 0 ? 10 : 100;
            op1 = { op: '×', val: factor, consumable: true };
            bridge1 = 'ENTIER';
            const addDec = [0.5, 2.5, 5, 10][Math.floor(Math.random() * 4)];
            op2 = { op: '+', val: addDec, consumable: true };
            const finalFixed = Math.round((startVal * factor + addDec) * SCALE);
            bridge2 = isIntegerFixed(finalFixed) ? 'ENTIER' : 'DÉCIMAL';
        } else {
            subtitle = 'Fractions & Pourcentages';
            const mult4 = [8, 12, 16, 20, 24][Math.floor(Math.random() * 5)];
            startVal = mult4;
            op1 = { op: '×', num: 3, den: 4, dispVal: '3/4', consumable: true };
            const mid = (mult4 * 3) / 4;
            bridge1 = mid % 3 === 0 ? 'DIV. 3' : 'PAIR';
            op2 = { op: '+', val: 0.5, dispVal: '1/2', consumable: true };
            bridge2 = 'DÉCIMAL';
        }

        const s1 = computeTileOperation(toFixedMath(startVal), { type: 'op', ...op1 });
        if (!s1.valid) continue;
        const s2 = difficulty >= 2
            ? computeTileOperation(s1.newValue, { type: 'op', ...op2 })
            : { valid: true, newValue: s1.newValue };
        if (!s2.valid) continue;

        const targetNum = s2.newValue / SCALE;
        // Sanctuaire multi-chemins : branche nord optimale + branche sud alternative ou leurre
        const tiles = [
            { x: 0, z: 0, type: 'start' },
            { x: 0, z: -1, type: 'op', ...op1 },
            { x: 1, z: -1, type: 'bridge', cond: bridge1 }
        ];

        if (difficulty >= 2) {
            tiles.push({ x: 2, z: -1, type: 'op', ...op2 });
            if (difficulty >= 3) {
                tiles.push({ x: 3, z: -1, type: 'bridge', cond: bridge2 });
                tiles.push({ x: 3, z: 0, type: 'goal', targetVal: targetNum });
                tiles.push({ x: 0, z: 1, type: 'op', ...op1 });
                tiles.push({ x: 1, z: 1, type: 'op', ...op2 });
                tiles.push({ x: 2, z: 1, type: 'bridge', cond: bridge2 });
                tiles.push({ x: 3, z: 1, type: 'op', op: 'none' });
            } else {
                tiles.push({ x: 2, z: 0, type: 'goal', targetVal: targetNum });
                tiles.push({ x: 1, z: 0, type: 'op', op: '+', val: 2, consumable: true });
            }
        } else {
            tiles.push({ x: 1, z: 0, type: 'goal', targetVal: targetNum });
            tiles.push({ x: 0, z: 1, type: 'op', op: '+', val: 1, consumable: true });
            tiles.push({ x: 1, z: 1, type: 'bridge', cond: bridge1 });
        }

        const candidate = {
            id: 100 + stageNum,
            chapter: 0,
            chapterName: 'Infini',
            subtitle,
            title: `Sanctuaire Infini #${stageNum}`,
            hint: `Applique d'abord ${op1.dispVal || op1.val}, franchis le pont ${bridge1}, puis poursuis vers ${formatFR(s2.newValue)}.`,
            startVal,
            targetVal: targetNum,
            tiles
        };

        const check = solveLevelBFS(candidate);
        if (check.solvable) {
            candidate.par = check.minMoves;
            if (difficulty >= 3) {
                candidate.maxMoves = check.minMoves;
            }
            return candidate;
        }
    }

    return JSON.parse(JSON.stringify(CAMPAIGN_LEVELS[0]));
}

/**
 * ========================================================================
 * 5. MOTEUR 3D ARCHITECTURAL (THREE.JS) & CONTRÔLEUR DU JEU
 * ========================================================================
 */
export class PrismaGame {
    constructor(racine, options = {}) {
        this.racine = racine;
        this.options = options;
        this.detacheurs = [];
        this.arrete = false;
        this.mode = 'menu'; // 'menu' | 'campaign' | 'endless'
        this.activeCalcMode = true;
        this.currentLevelIdx = 0;
        this.levelData = null;

        // État de partie Campagne / Défi Infini
        this.playerPos = { x: 0, z: 0 };
        this.currentValue = 0;
        this.usedMask = 0;
        this.consumableIndexMap = new Map();
        this.moveHistory = [];
        this.equationSteps = [];
        // Défis interactifs fluides (9 modes de présentation dont 4 Origine+Calcul, nombre de gemmes 2..6 ou progressif)
        this.answerDisplayStyle = lireStockage('prisma6_answer_style') || 'linked3d';
        this.choiceCountMode = lireStockage('prisma6_choice_count') || 'prog';
        this.pendingAstralMove = null;
        this.astralChoices = [];
        this.eliminatedChoices = new Set();
        this.hoveredGemIdx = -1;
        this.pendingCommaMove = null;
        this.commaState = null;
        this.pendingBridgeMove = null;
        this.bridgeOptions = [];

        // Défi infini
        this.endlessTheme = 'all';
        this.endlessDiff = 1;
        this.endlessSolved = 0;
        this.endlessScore = 0;

        this.selectedChapterFilter = 'all';
        this.savedStars = JSON.parse(lireStockage('prisma6_v3_stars') || '{}');
        this.bestEndless = parseInt(lireStockage('prisma6_endless_best') || '0', 10);

        // Vérification automatique et calcul du par de tous les 56 niveaux via le solveur BFS
        CAMPAIGN_LEVELS.forEach(lvl => {
            const limit = lvl.maxMoves || Infinity;
            const res = solveLevelBFS(lvl, null, limit);
            if (!res.solvable) {
                console.error(`[PRISMA] Niveau ${lvl.id} ("${lvl.title}") non résoluble !`);
                const fallback = solveLevelBFS(lvl);
                lvl.par = fallback.solvable ? fallback.minMoves : 4;
                if (lvl.maxMoves) lvl.maxMoves = lvl.par;
            } else {
                lvl.par = res.minMoves;
            }
        });

        // Caméra & Animation 3D
        this.camAzimuth = 0.55;
        this.camElevation = 0.78;
        this.camDistance = 12.5;
        this.camTargetAzimuth = 0.55;
        this.camTargetElevation = 0.78;
        this.camTargetDistance = 12.5;
        this.overviewDistance = 15.5;
        this.overviewTimer = 0;
        this.boardCenter = new THREE.Vector3(0, 0, 0);

        this.playerWorldPos = new THREE.Vector3(0, 0.28, 0);
        this.playerStartPos = new THREE.Vector3(0, 0.28, 0);
        this.playerTargetPos = new THREE.Vector3(0, 0.28, 0);
        this.moveAnimProgress = 1;

        this.tileMeshes = new Map();
        this.particles = [];
        this.toastTimeout = null;

        this.initThree();
        this.initGuardianMesh();
        this.buildAmbientArchitecture();
        this.initEvents();
        this.buildDecorativeMenuBoard();
    }

    initThree() {
        this.container = this.racine.getElementById('canvas-container');
        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.FogExp2(0x090f24, 0.022);

        this.camera = new THREE.PerspectiveCamera(44, this.largeur() / this.hauteur(), 0.1, 160);

        this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
        this.renderer.setSize(this.largeur(), this.hauteur());
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.container.appendChild(this.renderer.domElement);

        const hemiLight = new THREE.HemisphereLight(0xbae6fd, 0x1e1b4b, 0.85);
        this.scene.add(hemiLight);

        const dirLight = new THREE.DirectionalLight(0xfffbeb, 1.05);
        dirLight.position.set(9, 18, 11);
        dirLight.castShadow = true;
        dirLight.shadow.mapSize.width = 1024;
        dirLight.shadow.mapSize.height = 1024;
        dirLight.shadow.camera.near = 2;
        dirLight.shadow.camera.far = 45;
        const d = 14;
        dirLight.shadow.camera.left = -d;
        dirLight.shadow.camera.right = d;
        dirLight.shadow.camera.top = d;
        dirLight.shadow.camera.bottom = -d;
        this.scene.add(dirLight);

        const rimLight = new THREE.PointLight(0x22d3ee, 0.9, 30);
        rimLight.position.set(-8, 6, -8);
        this.scene.add(rimLight);

        this.boardGroup = new THREE.Group();
        this.scene.add(this.boardGroup);

        this.orbitGemsGroup = new THREE.Group();
        this.orbitGems = [];
        this.scene.add(this.orbitGemsGroup);

        this.raycaster = new THREE.Raycaster();
        this.pointerNDC = new THREE.Vector2();
    }

    buildAmbientArchitecture() {
        const skyCanvas = document.createElement('canvas');
        skyCanvas.width = 32;
        skyCanvas.height = 256;
        const sctx = skyCanvas.getContext('2d');
        const grad = sctx.createLinearGradient(0, 0, 0, 256);
        grad.addColorStop(0, '#040712');
        grad.addColorStop(0.45, '#0c1738');
        grad.addColorStop(0.8, '#1e1b4b');
        grad.addColorStop(1, '#312e81');
        sctx.fillStyle = grad;
        sctx.fillRect(0, 0, 32, 256);
        const skyTex = new THREE.CanvasTexture(skyCanvas);
        const skyGeo = new THREE.SphereGeometry(85, 24, 24);
        const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false });
        this.scene.add(new THREE.Mesh(skyGeo, skyMat));

        this.bgPillars = [];
        const pillarMat = new THREE.MeshStandardMaterial({
            color: 0x1e293b,
            roughness: 0.75,
            metalness: 0.15
        });
        const coords = [
            [-14, -4, -12, 1.4, 9],
            [15, -5, -13, 1.6, 11],
            [-16, -3, 11, 1.2, 8],
            [14, -4, 12, 1.5, 10],
            [0, -7, -18, 2.0, 12]
        ];
        coords.forEach(([x, y, z, w, h], i) => {
            const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), pillarMat);
            mesh.position.set(x, y, z);
            this.scene.add(mesh);
            this.bgPillars.push({ mesh, baseY: y, phase: i * 1.3 });
        });
    }

    initGuardianMesh() {
        this.guardianGroup = new THREE.Group();

        const crystalGeo = new THREE.OctahedronGeometry(0.44, 0);
        const crystalMat = new THREE.MeshStandardMaterial({
            color: 0x38bdf8,
            emissive: 0x0284c7,
            emissiveIntensity: 0.45,
            roughness: 0.2,
            metalness: 0.3
        });
        this.guardianCrystal = new THREE.Mesh(crystalGeo, crystalMat);
        this.guardianCrystal.position.y = 0.72;
        this.guardianCrystal.castShadow = true;
        this.guardianGroup.add(this.guardianCrystal);

        const ringGeo = new THREE.TorusGeometry(0.62, 0.035, 10, 36);
        const ringMat = new THREE.MeshStandardMaterial({
            color: 0xfbbf24,
            emissive: 0xd97706,
            emissiveIntensity: 0.35,
            roughness: 0.3
        });
        this.guardianRing = new THREE.Mesh(ringGeo, ringMat);
        this.guardianRing.position.y = 0.72;
        this.guardianRing.rotation.x = Math.PI / 2.4;
        this.guardianGroup.add(this.guardianRing);

        const badgeCanvas = document.createElement('canvas');
        badgeCanvas.width = 256;
        badgeCanvas.height = 128;
        this.badgeCanvas = badgeCanvas;
        this.badgeTexture = new THREE.CanvasTexture(badgeCanvas);
        const spriteMat = new THREE.SpriteMaterial({ map: this.badgeTexture, transparent: true });
        this.guardianBadge = new THREE.Sprite(spriteMat);
        this.guardianBadge.scale.set(1.55, 0.78, 1);
        this.guardianBadge.position.y = 1.65;
        this.guardianGroup.add(this.guardianBadge);

        this.scene.add(this.guardianGroup);
    }

    updateGuardianBadge() {
        const ctx = this.badgeCanvas.getContext('2d');
        ctx.clearRect(0, 0, 256, 128);

        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.beginPath();
        ctx.roundRect(24, 22, 208, 84, 24);
        ctx.fill();

        ctx.lineWidth = 4;
        ctx.strokeStyle = '#38bdf8';
        ctx.stroke();

        const txt = formatFR(this.currentValue);
        ctx.fillStyle = '#ffffff';
        ctx.font = `800 ${txt.length > 5 ? 40 : 48}px "JetBrains Mono", monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(txt, 128, 66);

        this.badgeTexture.needsUpdate = true;
    }

    createTileTexture(tile, used = false) {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');

        let bg = '#1e293b';
        let border = '#64748b';

        if (tile.type === 'start') {
            bg = '#0f172a';
            border = '#38bdf8';
        } else if (tile.type === 'goal') {
            bg = '#451a03';
            border = '#fbbf24';
        } else if (tile.type === 'bridge') {
            bg = '#3b0764';
            border = '#c084fc';
        } else if (tile.type === 'op') {
            if (tile.op === 'none' || used) {
                bg = '#1e293b';
                border = '#475569';
            } else if (tile.consumable) {
                bg = '#292524';
                border = '#f59e0b';
            } else {
                bg = '#083344';
                border = '#22d3ee';
            }
        }

        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, 256, 256);

        ctx.lineWidth = 10;
        ctx.strokeStyle = border;
        if (tile.type === 'op' && tile.consumable && !used) {
            ctx.setLineDash([18, 10]);
        }
        ctx.strokeRect(14, 14, 228, 228);
        ctx.setLineDash([]);

        if (tile.type === 'op' && tile.op !== 'none' && !tile.consumable) {
            ctx.lineWidth = 3;
            ctx.strokeStyle = 'rgba(103, 232, 249, 0.55)';
            ctx.strokeRect(26, 26, 204, 204);
        }

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        if (tile.type === 'start') {
            ctx.fillStyle = '#7dd3fc';
            ctx.font = '700 22px Inter, sans-serif';
            ctx.fillText('DÉPART', 128, 92);
            ctx.fillStyle = '#ffffff';
            ctx.font = '800 44px "JetBrains Mono", monospace';
            ctx.fillText(formatFR(toFixedMath(this.levelData ? this.levelData.startVal : 3)), 128, 150);
        } else if (tile.type === 'goal') {
            ctx.fillStyle = '#fde68a';
            ctx.font = '700 22px Inter, sans-serif';
            ctx.fillText('PORTAIL', 128, 86);
            ctx.fillStyle = '#fbbf24';
            const tgt = formatFR(toFixedMath(tile.targetVal));
            ctx.font = `800 ${tgt.length > 5 ? 40 : 50}px "JetBrains Mono", monospace`;
            ctx.fillText(`= ${tgt}`, 128, 148);
        } else if (tile.type === 'bridge') {
            ctx.fillStyle = '#e9d5ff';
            ctx.font = '700 20px Inter, sans-serif';
            ctx.fillText('PONT', 128, 86);
            ctx.fillStyle = '#ffffff';
            const fontSize = tile.cond.length > 9 ? 28 : (tile.cond.length > 6 ? 34 : 40);
            ctx.font = `800 ${fontSize}px "JetBrains Mono", monospace`;
            ctx.fillText(tile.cond, 128, 144);
        } else if (tile.type === 'op') {
            if (tile.op === 'none') {
                ctx.fillStyle = '#64748b';
                ctx.font = '700 28px Inter, sans-serif';
                ctx.fillText('•', 128, 128);
            } else if (used) {
                ctx.fillStyle = '#94a3b8';
                ctx.font = '700 24px Inter, sans-serif';
                ctx.fillText('UTILISÉE', 128, 128);
            } else {
                const sim = computeTileOperation(SCALE, tile);
                const label = sim.expr || '';
                ctx.fillStyle = '#ffffff';
                ctx.font = `800 ${label.length > 6 ? 38 : 46}px "JetBrains Mono", monospace`;
                ctx.fillText(label, 128, 118);

                ctx.fillStyle = tile.consumable ? '#fcd34d' : '#67e8f9';
                ctx.font = '700 18px Inter, sans-serif';
                ctx.fillText(tile.consumable ? '[ 1× ]' : '[ ∞ ]', 128, 184);
            }
        }

        const tex = new THREE.CanvasTexture(canvas);
        tex.anisotropy = 4;
        return tex;
    }

    buildDecorativeMenuBoard() {
        this.levelData = CAMPAIGN_LEVELS[0];
        this.currentValue = toFixedMath(3);
        this.buildBoardFromLevel(CAMPAIGN_LEVELS[0], true);
        this.updateGuardianBadge();
    }

    loadLevel(level, isCampaign = true) {
        this.mode = isCampaign ? 'campaign' : 'endless';
        this.levelData = JSON.parse(JSON.stringify(level));

        const startTile = this.levelData.tiles.find(t => t.type === 'start') || { x: 0, z: 0 };
        this.playerPos = { x: startTile.x, z: startTile.z };
        this.currentValue = toFixedMath(this.levelData.startVal);
        this.usedMask = 0;
        this.moveHistory = [];
        this.equationSteps = [formatFR(this.currentValue)];
        this.movesCount = 0;
        this.calcErrorsCount = 0;
        this.isVictory = false;
        this.isDeadlocked = false;
        this.hintStage = 0;
        this.hintHighlightKey = null;

        this.buildBoardFromLevel(this.levelData, true);

        // Démarrer avec une vue d'ensemble panoramique de tout le sanctuaire
        this.camTargetAzimuth = 0.55;
        this.camTargetElevation = 0.94;
        this.camTargetDistance = this.overviewDistance;
        this.overviewTimer = 2.8;

        this.updateBoardStates();
        this.updateGuardianBadge();
        this.updateHUD();
    }

    buildBoardFromLevel(level, instantPlayer = false) {
        this.closeAllInteractiveOverlays();
        this.hideTooltip();
        this.racine.getElementById('hint-banner').classList.add('hidden');
        this.racine.getElementById('deadlock-banner').classList.add('hidden');

        while (this.boardGroup.children.length > 0) {
            this.boardGroup.remove(this.boardGroup.children[0]);
        }
        this.tileMeshes.clear();
        this.consumableIndexMap.clear();

        let cIdx = 0;
        let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
        const spacing = 2.25;

        level.tiles.forEach(t => {
            const key = `${t.x},${t.z}`;
            if (t.type === 'op' && t.op !== 'none' && t.consumable) {
                this.consumableIndexMap.set(key, cIdx++);
            }

            minX = Math.min(minX, t.x);
            maxX = Math.max(maxX, t.x);
            minZ = Math.min(minZ, t.z);
            maxZ = Math.max(maxZ, t.z);

            const group = new THREE.Group();
            const geo = new THREE.BoxGeometry(2.02, 0.55, 2.02);

            let sideColor = 0x1e293b;
            if (t.type === 'goal') sideColor = 0x92400e;
            else if (t.type === 'bridge') sideColor = 0x581c87;
            else if (t.type === 'start') sideColor = 0x0369a1;

            const sideMat = new THREE.MeshStandardMaterial({ color: sideColor, roughness: 0.6 });
            const topTex = this.createTileTexture(t, false);
            const topMat = new THREE.MeshStandardMaterial({ map: topTex, roughness: 0.42 });

            const mesh = new THREE.Mesh(geo, [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]);
            mesh.receiveShadow = true;
            mesh.castShadow = true;
            mesh.userData = { tileKey: key };
            group.add(mesh);

            if (t.type === 'goal') {
                const portalGeo = new THREE.TorusGeometry(0.68, 0.05, 10, 32);
                const portalMat = new THREE.MeshStandardMaterial({
                    color: 0xfbbf24,
                    emissive: 0xf59e0b,
                    emissiveIntensity: 0.65
                });
                const portalRing = new THREE.Mesh(portalGeo, portalMat);
                portalRing.position.y = 0.85;
                group.add(portalRing);
            }

            group.position.set(t.x * spacing, 0, t.z * spacing);
            this.boardGroup.add(group);

            this.tileMeshes.set(key, {
                data: t,
                group,
                mesh,
                nominalY: 0,
                currentY: 0,
                targetY: 0,
                isRaised: true,
                isAccessible: false
            });
        });

        this.boardCenter.set(((minX + maxX) / 2) * spacing, 0, ((minZ + maxZ) / 2) * spacing);
        const spanX = (maxX - minX + 1) * spacing;
        const spanZ = (maxZ - minZ + 1) * spacing;
        this.overviewDistance = Math.max(13.5, Math.min(22, Math.max(spanX, spanZ) * 1.4 + 6.5));

        if (instantPlayer) {
            this.playerWorldPos.set(this.playerPos.x * spacing, 0.28, this.playerPos.z * spacing);
            this.playerStartPos.copy(this.playerWorldPos);
            this.playerTargetPos.copy(this.playerWorldPos);
            this.moveAnimProgress = 1;
            this.guardianGroup.position.copy(this.playerWorldPos);
        }
    }

    updateBoardStates() {
        if (!this.levelData) return;

        const activeTarget = this.pendingAstralMove || this.pendingCommaMove || this.pendingBridgeMove;
        const pendingKey = activeTarget ? `${activeTarget.tx},${activeTarget.tz}` : null;

        this.tileMeshes.forEach((entry, key) => {
            const t = entry.data;
            const cIdx = this.consumableIndexMap.get(key);
            const isUsed = cIdx !== undefined && ((this.usedMask >> cIdx) & 1) === 1;

            if (t.type === 'op' && t.consumable) {
                if (entry.mesh.material[2].map) {
                    entry.mesh.material[2].map.dispose();
                }
                entry.mesh.material[2].map = this.createTileTexture(t, isUsed);
                entry.mesh.material[2].needsUpdate = true;
            }

            if (t.type === 'bridge') {
                const ok = checkBridgeCondition(this.currentValue, t.cond);
                entry.isRaised = ok;
                entry.targetY = ok ? 0 : -0.75;
            } else {
                entry.isRaised = true;
                entry.targetY = 0;
            }

            const isAdj = Math.abs(t.x - this.playerPos.x) + Math.abs(t.z - this.playerPos.z) === 1;
            entry.isAccessible = isAdj;

            if (pendingKey === key) {
                entry.mesh.material[2].emissive.setHex(0xf59e0b);
                entry.mesh.material[2].emissiveIntensity = 0.55;
            } else if (this.hintHighlightKey === key) {
                entry.mesh.material[2].emissive.setHex(0x10b981);
                entry.mesh.material[2].emissiveIntensity = 0.55;
            } else if (isAdj && !this.isVictory) {
                entry.mesh.material[2].emissive.setHex(0x0ea5e9);
                entry.mesh.material[2].emissiveIntensity = 0.22;
            } else {
                entry.mesh.material[2].emissive.setHex(0x000000);
                entry.mesh.material[2].emissiveIntensity = 0;
            }
        });

        if (this.mode === 'campaign' || this.mode === 'endless') {
            const maxM = this.levelData.maxMoves || Infinity;
            const remainingMoves = maxM === Infinity ? Infinity : Math.max(0, maxM - this.movesCount);
            const check = solveLevelBFS(this.levelData, {
                x: this.playerPos.x,
                z: this.playerPos.z,
                fixedVal: this.currentValue,
                usedMask: this.usedMask
            }, remainingMoves);
            this.isDeadlocked = !check.solvable && !this.isVictory;
            const bannerEl = this.racine.getElementById('deadlock-banner');
            if (this.isDeadlocked) {
                if (maxM !== Infinity && remainingMoves === 0) {
                    bannerEl.innerHTML = `⚡ <strong>Limite de ${maxM} déplacements atteinte !</strong> Clique sur <span class="underline text-amber-300">Annuler (Z)</span> ou <span class="underline text-amber-300">Rejouer (R)</span> pour anticiper un chemin plus court.`;
                } else if (maxM !== Infinity) {
                    bannerEl.innerHTML = `⚡ <strong>Plus assez de déplacements (${remainingMoves} restant${remainingMoves > 1 ? 's' : ''}) !</strong> Clique sur <span class="underline text-amber-300">Annuler (Z)</span> ou <span class="underline text-amber-300">Rejouer (R)</span>.`;
                } else {
                    bannerEl.innerHTML = `⚠️ Impasse détectée : aucun chemin ne mène plus au portail. Clique sur <span class="underline text-amber-300">Annuler (Z)</span> ou <span class="underline text-amber-300">Rejouer (R)</span> !`;
                }
            }
            bannerEl.classList.toggle('hidden', !this.isDeadlocked);
            this.racine.getElementById('btn-undo').classList.toggle('pulse-rescue', this.isDeadlocked && this.moveHistory.length > 0);
            this.racine.getElementById('btn-restart').classList.toggle('pulse-rescue', this.isDeadlocked);
        }
    }

    tryMoveTo(tx, tz) {
        if (this.mode === 'menu' || this.isVictory) return;

        if (this.levelData && this.levelData.maxMoves && this.movesCount >= this.levelData.maxMoves) {
            sound.playError();
            this.showToast(`⚡ Limite de ${this.levelData.maxMoves} déplacements atteinte ! Utilise Annuler (Z) ou Rejouer (R).`);
            return;
        }

        const targetKey = `${tx},${tz}`;
        const entry = this.tileMeshes.get(targetKey);
        if (!entry) return;

        const dist = Math.abs(tx - this.playerPos.x) + Math.abs(tz - this.playerPos.z);
        if (dist !== 1) return;

        const activeChallenge = this.pendingAstralMove || this.pendingCommaMove || this.pendingBridgeMove;
        if (activeChallenge) {
            if (activeChallenge.tx === tx && activeChallenge.tz === tz) {
                this.showToast("✨ Choisis ta réponse directement autour du cristal ou sur le pont !");
                return;
            }
            this.closeAllInteractiveOverlays();
        }

        const tile = entry.data;

        // 1. Pont Mécanique -> Étiquettes Éclair au-dessus du pont
        if (tile.type === 'bridge') {
            const ok = checkBridgeCondition(this.currentValue, tile.cond);
            if (this.activeCalcMode) {
                this.openBridgeTagsOverlay(tx, tz, tile, ok);
                return;
            }
            if (!ok) {
                sound.playError();
                this.showToast(`🌉 Pont abaissé : ${formatFR(this.currentValue)} ne vérifie pas "${tile.cond}".`);
                return;
            }
            sound.playBridge();
            this.executeValidatedMove(tx, tz, this.currentValue, this.usedMask, '');
            return;
        }

        // 2. Dalle Opératrice -> Virgule Magnétique Glissante ou Choix Fluide
        if (tile.type === 'op' && tile.op !== 'none') {
            const cIdx = this.consumableIndexMap.get(targetKey);
            const alreadyUsed = cIdx !== undefined && ((this.usedMask >> cIdx) & 1) === 1;
            if (!alreadyUsed) {
                const sim = computeTileOperation(this.currentValue, tile);
                if (!sim.valid) {
                    sound.playError();
                    this.showToast(`❌ Opération impossible : ${sim.reason}`);
                    return;
                }
                const nextMask = cIdx !== undefined ? (this.usedMask | (1 << cIdx)) : this.usedMask;
                if (this.activeCalcMode) {
                    const isPowerOf10 = (tile.op === '×' || tile.op === '÷') && (tile.val === 10 || tile.val === 100);
                    if (isPowerOf10) {
                        this.openSlidingCommaOverlay(tx, tz, tile, sim, nextMask);
                    } else {
                        this.openAstralRingOverlay(tx, tz, tile, sim, nextMask);
                    }
                    return;
                }
                this.executeValidatedMove(tx, tz, sim.newValue, nextMask, sim.expr);
                return;
            }
        }

        // 3. Portail de Sortie
        if (tile.type === 'goal') {
            const targetFixed = toFixedMath(tile.targetVal);
            if (this.currentValue !== targetFixed) {
                sound.playError();
                this.showToast(`🎯 Le portail exige exactement ${formatFR(targetFixed)} (tu as ${formatFR(this.currentValue)}).`);
                return;
            }
        }

        this.executeValidatedMove(tx, tz, this.currentValue, this.usedMask, '');
    }

    executeValidatedMove(tx, tz, newValue, newMask, exprLabel) {
        // Dès le premier mouvement du joueur, quitter doucement la vue d'ensemble pour suivre le Gardien
        if (this.overviewTimer > 0) {
            this.overviewTimer = 0;
            this.camTargetDistance = 12.4;
            this.camTargetElevation = 0.78;
        }

        this.moveHistory.push({
            x: this.playerPos.x,
            z: this.playerPos.z,
            value: this.currentValue,
            mask: this.usedMask,
            stepsLen: this.equationSteps.length
        });

        this.playerPos = { x: tx, z: tz };
        this.currentValue = newValue;
        this.usedMask = newMask;
        this.movesCount++;
        this.hintHighlightKey = null;

        if (exprLabel) {
            this.equationSteps.push(`${exprLabel} → ${formatFR(newValue)}`);
        }

        const spacing = 2.25;
        this.playerStartPos.copy(this.playerWorldPos);
        this.playerTargetPos.set(tx * spacing, 0.28, tz * spacing);
        this.moveAnimProgress = 0;

        sound.playStep(newValue);
        this.updateGuardianBadge();
        this.updateBoardStates();
        this.updateHUD();

        const entry = this.tileMeshes.get(`${tx},${tz}`);
        if (entry && entry.data.type === 'goal' && newValue === toFixedMath(entry.data.targetVal)) {
            setTimeout(() => this.handleVictory(), 280);
        }
    }

    undoMove() {
        if (this.moveHistory.length === 0 || this.isVictory) return;
        this.closeAllInteractiveOverlays();
        const prev = this.moveHistory.pop();
        this.playerPos = { x: prev.x, z: prev.z };
        this.currentValue = prev.value;
        this.usedMask = prev.mask;
        this.movesCount = Math.max(0, this.movesCount - 1);
        this.equationSteps = this.equationSteps.slice(0, prev.stepsLen);
        this.hintHighlightKey = null;

        const spacing = 2.25;
        this.playerStartPos.copy(this.playerWorldPos);
        this.playerTargetPos.set(prev.x * spacing, 0.28, prev.z * spacing);
        this.moveAnimProgress = 0;

        sound.playStep(this.currentValue);
        this.updateGuardianBadge();
        this.updateBoardStates();
        this.updateHUD();
    }

    restartLevel() {
        if (!this.levelData) return;
        this.loadLevel(this.levelData, this.mode === 'campaign');
    }

    triggerHint() {
        if (!this.levelData || this.isVictory) return;

        const banner = this.racine.getElementById('hint-banner');
        if (this.hintStage === 0) {
            this.hintStage = 1;
            banner.innerHTML = `💡 <strong>Conseil :</strong> ${this.levelData.hint} <span class="text-emerald-300 underline ml-1">(Clique à nouveau pour éclairer la prochaine case)</span>`;
            banner.classList.remove('hidden');
        } else {
            const res = solveLevelBFS(this.levelData, {
                x: this.playerPos.x,
                z: this.playerPos.z,
                fixedVal: this.currentValue,
                usedMask: this.usedMask
            });
            if (res.solvable && res.nextMove) {
                this.hintHighlightKey = `${res.nextMove.x},${res.nextMove.z}`;
                this.updateBoardStates();
                banner.innerHTML = `✨ La prochaine case optimale vers le portail est éclairée en <strong>vert</strong> !`;
            } else {
                banner.innerHTML = `⚠️ Aucune issue depuis cette case : utilise <strong>Annuler</strong> ou <strong>Rejouer</strong>.`;
            }
            banner.classList.remove('hidden');
        }
    }

    // ====================================================================
    // MÉCANIQUES FLUIDES : 6 PRÉSENTATIONS, 2 À 6 GEMMES & MODE LIBRE
    // ====================================================================
    getActiveChoiceCount() {
        if (this.choiceCountMode !== 'prog') {
            const parsed = parseInt(this.choiceCountMode, 10);
            return Math.max(2, Math.min(6, Number.isFinite(parsed) ? parsed : 4));
        }
        if (this.mode === 'endless') {
            return Math.min(6, 2 + this.endlessSolved);
        }
        const chap = this.levelData ? (this.levelData.chapter || 1) : 1;
        return Math.min(6, Math.max(2, chap + 1));
    }

    setActiveCalcMode(isCalc) {
        this.activeCalcMode = Boolean(isCalc);
        const btnCalc = this.racine.getElementById('btn-mode-calc');
        const btnFree = this.racine.getElementById('btn-mode-free');
        const desc = this.racine.getElementById('menu-mode-desc');
        const opts = this.racine.getElementById('menu-calc-options');

        if (btnCalc && btnFree) {
            btnCalc.className = this.activeCalcMode
                ? 'btn-emerald rounded-xl px-3 py-2 text-center cursor-pointer'
                : 'glass-button rounded-xl px-3 py-2 text-center text-slate-200 cursor-pointer';
            btnFree.className = !this.activeCalcMode
                ? 'btn-cyan rounded-xl px-3 py-2 text-center cursor-pointer'
                : 'glass-button rounded-xl px-3 py-2 text-center text-slate-200 cursor-pointer';
        }
        if (desc) {
            desc.textContent = this.activeCalcMode
                ? 'Calcul fluide requis avant chaque mouvement (modifiable aussi en jeu).'
                : 'Exploration libre : le cristal avance directement sans calcul.';
        }
        if (opts) {
            opts.classList.toggle('opacity-45', !this.activeCalcMode);
        }
        this.updateHUD();
    }

    setChoiceCountMode(newMode) {
        this.choiceCountMode = String(newMode);
        ecrireStockage('prisma6_choice_count', this.choiceCountMode);

        this.racine.querySelectorAll('.count-select-btn').forEach(btn => {
            const active = btn.dataset.count === this.choiceCountMode;
            const spanClass = btn.dataset.count === 'prog' ? 'col-span-2 sm:col-span-1' : '';
            btn.className = active
                ? `count-select-btn btn-gold rounded-xl py-1.5 px-1 text-center ${spanClass} cursor-pointer`
                : `count-select-btn glass-button rounded-xl py-1.5 px-1 text-center text-slate-200 ${spanClass} cursor-pointer`;
        });

        this.racine.querySelectorAll('.live-count-btn').forEach(btn => {
            const active = btn.dataset.count === this.choiceCountMode;
            btn.className = active
                ? 'live-count-btn px-1.5 py-0.5 rounded-lg bg-amber-400/30 border border-amber-300 text-amber-200 cursor-pointer'
                : 'live-count-btn px-1.5 py-0.5 rounded-lg bg-slate-800/80 border border-white/10 text-slate-300 hover:text-white cursor-pointer';
        });

        this.updateHUD();

        // Si un calcul est ouvert, régénérer instantanément le nouveau nombre de gemmes
        if (this.pendingAstralMove) {
            const { tile, simResult } = this.pendingAstralMove;
            const count = this.getActiveChoiceCount();
            this.eliminatedChoices = new Set();
            this.astralChoices = this.generateAstralChoices(this.currentValue, tile, simResult.newValue, count);
            this.renderAstralPrompt();
        }
    }

    cycleChoiceCountMode() {
        const order = ['prog', '2', '3', '4', '5', '6'];
        const nextIdx = (order.indexOf(this.choiceCountMode) + 1) % order.length;
        this.setChoiceCountMode(order[nextIdx]);
        const label = this.choiceCountMode === 'prog'
            ? `Progressif 2→6 (actuellement ${this.getActiveChoiceCount()})`
            : `${this.choiceCountMode} propositions / gemmes`;
        this.showToast(`Nombre de gemmes : ${label}`);
    }

    getStyleMeta(style) {
        const meta = {
            linked3d: { icon: '🔗', label: 'Rayons 3D', full: '🔗 Rayons Orbitaux 3D (Origine + Calcul)' },
            constellation: { icon: '⚡', label: 'Constellation', full: '⚡ Constellation d\'Équations' },
            bridges: { icon: '🌉', label: 'Ponts Calcul', full: '🌉 Ponts de Calcul' },
            prism: { icon: '🔮', label: 'Prisme', full: '🔮 Prisme Réfracteur' },
            arc: { icon: '🌈', label: 'Arc Céleste', full: '🌈 Arc Céleste' },
            scale: { icon: '📏', label: 'Droite 6ème', full: '📏 Droite Graduée 6ème' },
            astrolabe: { icon: '🧭', label: 'Astrolabe', full: '🧭 Astrolabe Circulaire' },
            gems3d: { icon: '💎', label: 'Gemmes 3D', full: '💎 Gemmes en Orbite 3D' },
            target: { icon: '🎯', label: 'Rosace Cible', full: '🎯 Rosace sur Dalle Cible' }
        };
        return meta[style] || meta.linked3d;
    }

    setAnswerDisplayStyle(newStyle) {
        this.answerDisplayStyle = newStyle;
        ecrireStockage('prisma6_answer_style', newStyle);
        const meta = this.getStyleMeta(newStyle);

        this.racine.querySelectorAll('.style-select-btn').forEach(btn => {
            const active = btn.dataset.style === newStyle;
            const btnLinked = ['linked3d', 'constellation', 'bridges', 'prism'].includes(btn.dataset.style);
            btn.className = active
                ? 'style-select-btn btn-cyan rounded-xl py-2 px-1.5 text-center cursor-pointer'
                : `style-select-btn glass-button rounded-xl py-2 px-1.5 text-center ${btnLinked ? 'text-amber-200' : 'text-slate-200'} cursor-pointer`;
        });

        const hudCampaignBtn = this.racine.getElementById('hud-style-cycle-btn');
        if (hudCampaignBtn) hudCampaignBtn.textContent = `${meta.icon} ${meta.label} ↻`;
        const hudEndlessBtn = this.racine.getElementById('hud-endless-style-btn');
        if (hudEndlessBtn) hudEndlessBtn.textContent = `${meta.icon} ${meta.label} ↻`;

        const badge = this.racine.getElementById('astral-mode-badge');
        if (badge) badge.textContent = meta.full;
        this.racine.querySelectorAll('.live-style-btn').forEach(btn => {
            const active = btn.dataset.style === newStyle;
            btn.className = active
                ? 'live-style-btn px-1.5 py-0.5 rounded-lg text-xs bg-cyan-500/35 border border-cyan-300 text-white cursor-pointer'
                : 'live-style-btn px-1.5 py-0.5 rounded-lg text-xs bg-slate-800/80 border border-white/10 text-slate-300 hover:text-white cursor-pointer';
        });

        if (this.pendingAstralMove) {
            this.renderAstralPrompt();
        }
    }

    cycleAnswerDisplayStyle() {
        const order = ['linked3d', 'constellation', 'bridges', 'prism', 'arc', 'scale', 'astrolabe', 'gems3d', 'target'];
        const nextIdx = (order.indexOf(this.answerDisplayStyle) + 1) % order.length;
        this.setAnswerDisplayStyle(order[nextIdx]);
        const meta = this.getStyleMeta(this.answerDisplayStyle);
        this.showToast(`Présentation des réponses : ${meta.full}`);
    }

    clearOrbitGems() {
        while (this.orbitGemsGroup.children.length > 0) {
            this.orbitGemsGroup.remove(this.orbitGemsGroup.children[0]);
        }
        this.orbitGems = [];
        this.hoveredGemIdx = -1;
    }

    buildOrbitGems3D() {
        this.clearOrbitGems();
        const gemColors = [0x38bdf8, 0xfbbf24, 0x34d399, 0xc084fc, 0xf472b6, 0xfb923c];
        const gemEmissive = [0x0284c7, 0xd97706, 0x059669, 0x7e22ce, 0xdb2777, 0xea580c];
        const total = Math.max(2, this.astralChoices.length);
        const withLinks = this.answerDisplayStyle === 'linked3d';

        this.astralChoices.forEach((choiceFixed, idx) => {
            const isEliminated = this.eliminatedChoices.has(idx);
            const holder = new THREE.Group();

            const geo = new THREE.OctahedronGeometry(0.32, 0);
            const mat = new THREE.MeshStandardMaterial({
                color: isEliminated ? 0x9f1239 : gemColors[idx % gemColors.length],
                emissive: isEliminated ? 0x881337 : gemEmissive[idx % gemEmissive.length],
                emissiveIntensity: isEliminated ? 0.2 : 0.65,
                roughness: 0.18,
                metalness: 0.25,
                transparent: isEliminated,
                opacity: isEliminated ? 0.35 : 1
            });
            const mesh = new THREE.Mesh(geo, mat);
            mesh.userData = { gemIdx: idx };
            holder.add(mesh);

            const haloGeo = new THREE.RingGeometry(0.36, 0.43, 24);
            const haloMat = new THREE.MeshBasicMaterial({
                color: isEliminated ? 0xfb7185 : 0xfde68a,
                side: THREE.DoubleSide,
                transparent: true,
                opacity: isEliminated ? 0.2 : 0.65
            });
            const halo = new THREE.Mesh(haloGeo, haloMat);
            halo.rotation.x = Math.PI / 2;
            holder.add(halo);

            this.orbitGemsGroup.add(holder);

            let linkLine = null;
            if (withLinks) {
                const lineGeo = new THREE.BufferGeometry().setFromPoints([
                    new THREE.Vector3(0, 0, 0),
                    new THREE.Vector3(0, 0, 0)
                ]);
                const lineMat = new THREE.LineBasicMaterial({
                    color: isEliminated ? 0xfb7185 : 0xfbbf24,
                    transparent: true,
                    opacity: isEliminated ? 0.22 : 0.85
                });
                linkLine = new THREE.Line(lineGeo, lineMat);
                this.orbitGemsGroup.add(linkLine);
            }

            this.orbitGems.push({
                holder,
                mesh,
                halo,
                linkLine,
                idx,
                baseAngle: (idx / total) * Math.PI * 2 + Math.PI / 4
            });
        });
    }

    closeAllInteractiveOverlays() {
        this.pendingAstralMove = null;
        this.astralChoices = [];
        this.eliminatedChoices.clear();
        this.clearOrbitGems();
        const astralEl = this.racine.getElementById('astral-ring-overlay');
        if (astralEl) astralEl.classList.add('hidden');

        this.pendingCommaMove = null;
        this.commaState = null;
        const commaEl = this.racine.getElementById('sliding-comma-overlay');
        if (commaEl) commaEl.classList.add('hidden');

        this.pendingBridgeMove = null;
        this.bridgeOptions = [];
        const bridgeEl = this.racine.getElementById('bridge-tags-overlay');
        if (bridgeEl) bridgeEl.classList.add('hidden');

        this.updateBoardStates();
    }

    projectWorldToScreen(worldVec) {
        const v = worldVec.clone().project(this.camera);
        return {
            x: (v.x * 0.5 + 0.5) * this.largeur(),
            y: (-v.y * 0.5 + 0.5) * this.hauteur()
        };
    }

    updateFloatingOverlays() {
        // 1. Les 9 modes de présentation des réponses (dont 4 Origine+Calcul -> Gemme)
        if (this.pendingAstralMove) {
            const style = this.answerDisplayStyle;
            const svgLayer = this.racine.getElementById('astral-svg-layer');
            const pill = this.racine.getElementById('astral-center-pill');
            const orbEls = this.racine.querySelectorAll('#astral-orbs-container .astral-choice-btn');
            const count = Math.max(2, this.astralChoices.length);

            const guardianCenter = this.guardianGroup.position.clone();
            guardianCenter.y += 0.9;
            const gScreen = this.projectWorldToScreen(guardianCenter);
            const gSafeX = Math.max(195, Math.min(this.largeur() - 195, gScreen.x));
            const gSafeY = Math.max(230, Math.min(this.hauteur() - 165, gScreen.y));

            if (style === 'constellation') {
                // PRÉSENTATION B : CONSTELLATION D'ÉQUATIONS ([ Origine ] ──▶ [ Opération ] ──▶ [ 💎 Résultat ])
                const originEl = this.racine.getElementById('astral-origin-node');
                const opEls = this.racine.querySelectorAll('#astral-orbs-container .astral-op-mid-node');
                const originX = gSafeX;
                const originY = Math.max(235, gSafeY - 28);
                if (originEl) {
                    originEl.style.left = `${originX}px`;
                    originEl.style.top = `${originY}px`;
                }

                pill.style.left = `${gSafeX}px`;
                pill.style.top = `${Math.min(this.hauteur() - 85, originY + 95)}px`;

                const baseR = this.largeur() < 640 ? 155 : 192;
                const radius = count >= 5 ? baseR + 18 : baseR;
                const spreadHalf = Math.min(76, 26 + (count - 1) * 11);
                const startDeg = -90 - spreadHalf;
                const endDeg = -90 + spreadHalf;

                let linesSVG = '';
                for (let idx = 0; idx < count; idx++) {
                    const deg = startDeg + ((endDeg - startDeg) * idx) / (count - 1);
                    const ang = (deg * Math.PI) / 180;
                    const gx = originX + Math.cos(ang) * radius;
                    const gy = originY + Math.sin(ang) * radius;
                    const mx = originX + Math.cos(ang) * (radius * 0.52);
                    const my = originY + Math.sin(ang) * (radius * 0.52);

                    const orb = orbEls[idx];
                    if (orb) {
                        orb.style.left = `${gx}px`;
                        orb.style.top = `${gy}px`;
                    }
                    const opNode = opEls[idx];
                    if (opNode) {
                        opNode.style.left = `${mx}px`;
                        opNode.style.top = `${my}px`;
                    }

                    const isElim = this.eliminatedChoices.has(idx);
                    const col = isElim ? '#fb7185' : '#38bdf8';
                    const op = isElim ? '0.25' : '0.8';
                    linesSVG += `
                        <line x1="${originX}" y1="${originY}" x2="${gx}" y2="${gy}" stroke="${col}" stroke-width="2.5" opacity="${op}" />
                        <circle cx="${gx}" cy="${gy}" r="4" fill="#fbbf24" opacity="${op}" />
                    `;
                }
                svgLayer.innerHTML = linesSVG;
            } else if (style === 'bridges') {
                // PRÉSENTATION C : PONTS DE CALCUL ([ Origine ] ══[ Opération ]══▶ [ 💎 Résultat ])
                const rowH = this.largeur() < 640 ? 44 : 48;
                const totalH = (count - 1) * rowH;
                const topRowY = Math.max(165, Math.min(this.hauteur() - totalH - 135, gSafeY - totalH - 46));
                const leftX = Math.max(72, gSafeX - 122);
                const midX = gSafeX - 18;
                const rightX = Math.min(this.largeur() - 78, gSafeX + 106);

                pill.style.left = `${gSafeX}px`;
                pill.style.top = `${Math.max(88, topRowY - 64)}px`;

                const origEls = this.racine.querySelectorAll('#astral-orbs-container .astral-bridge-orig');
                const opEls = this.racine.querySelectorAll('#astral-orbs-container .astral-bridge-op');

                let bridgesSVG = '';
                for (let idx = 0; idx < count; idx++) {
                    const ry = topRowY + idx * rowH;
                    if (origEls[idx]) {
                        origEls[idx].style.left = `${leftX}px`;
                        origEls[idx].style.top = `${ry}px`;
                    }
                    if (opEls[idx]) {
                        opEls[idx].style.left = `${midX}px`;
                        opEls[idx].style.top = `${ry}px`;
                    }
                    if (orbEls[idx]) {
                        orbEls[idx].style.left = `${rightX}px`;
                        orbEls[idx].style.top = `${ry}px`;
                    }

                    const isElim = this.eliminatedChoices.has(idx);
                    const strokeCol = isElim ? '#fb7185' : '#fbbf24';
                    const op = isElim ? '0.25' : '0.8';
                    bridgesSVG += `
                        <line x1="${leftX}" y1="${ry}" x2="${rightX - 38}" y2="${ry}" stroke="${strokeCol}" stroke-width="3" stroke-dasharray="6 4" opacity="${op}" />
                        <polygon points="${rightX - 34},${ry} ${rightX - 44},${ry - 5} ${rightX - 44},${ry + 5}" fill="${strokeCol}" opacity="${op}" />
                    `;
                }
                svgLayer.innerHTML = bridgesSVG;
            } else if (style === 'prism') {
                // PRÉSENTATION D : PRISME RÉFRACTEUR ([ Origine ] ──▶ ▲ [ Opération ] ══< [ 💎 Gemmes ])
                const originEl = this.racine.getElementById('astral-origin-node');
                const prismEl = this.racine.getElementById('astral-prism-node');
                const prismX = gSafeX;
                const prismY = Math.max(205, gSafeY - 82);
                const originX = gSafeX;
                const originY = prismY + 66;

                if (originEl) {
                    originEl.style.left = `${originX}px`;
                    originEl.style.top = `${originY}px`;
                }
                if (prismEl) {
                    prismEl.style.left = `${prismX}px`;
                    prismEl.style.top = `${prismY}px`;
                }

                pill.style.left = `${gSafeX}px`;
                pill.style.top = `${Math.min(this.hauteur() - 85, originY + 78)}px`;

                const baseR = this.largeur() < 640 ? 115 : 142;
                const radius = count >= 5 ? baseR + 16 : baseR;
                const spreadHalf = Math.min(74, 26 + (count - 1) * 11);
                const startDeg = -90 - spreadHalf;
                const endDeg = -90 + spreadHalf;
                const spectrum = ['#38bdf8', '#fbbf24', '#34d399', '#c084fc', '#f472b6', '#fb923c'];

                let prismSVG = `
                    <line x1="${originX}" y1="${originY}" x2="${prismX}" y2="${prismY}" stroke="#ffffff" stroke-width="4" opacity="0.88" />
                    <polygon points="${prismX},${prismY - 26} ${prismX - 28},${prismY + 20} ${prismX + 28},${prismY + 20}"
                             fill="rgba(14, 165, 233, 0.28)" stroke="#38bdf8" stroke-width="2.5" />
                `;

                for (let idx = 0; idx < count; idx++) {
                    const deg = startDeg + ((endDeg - startDeg) * idx) / (count - 1);
                    const ang = (deg * Math.PI) / 180;
                    const gx = prismX + Math.cos(ang) * radius;
                    const gy = prismY + Math.sin(ang) * radius;
                    const orb = orbEls[idx];
                    if (orb) {
                        orb.style.left = `${gx}px`;
                        orb.style.top = `${gy}px`;
                    }
                    const isElim = this.eliminatedChoices.has(idx);
                    const beamCol = isElim ? '#fb7185' : spectrum[idx % spectrum.length];
                    const op = isElim ? '0.24' : '0.88';
                    prismSVG += `<line x1="${prismX}" y1="${prismY - 8}" x2="${gx}" y2="${gy}" stroke="${beamCol}" stroke-width="3" opacity="${op}" />`;
                }
                svgLayer.innerHTML = prismSVG;
            } else if (style === 'arc') {
                // MODE 1 : ARC CÉLESTE (Éventail lumineux adaptatif de 2 à 6 propositions)
                const baseR = this.largeur() < 640 ? 115 : 148;
                const radius = count >= 5 ? baseR + 18 : baseR;
                const spreadHalf = Math.min(72, 24 + (count - 1) * 11);
                const startDeg = -90 - spreadHalf;
                const endDeg = -90 + spreadHalf;
                const arcAngles = [];
                for (let i = 0; i < count; i++) {
                    const deg = startDeg + ((endDeg - startDeg) * i) / (count - 1);
                    arcAngles.push((deg * Math.PI) / 180);
                }

                pill.style.left = `${gSafeX}px`;
                pill.style.top = `${Math.min(this.hauteur() - 85, gSafeY + 72)}px`;

                const startPt = { x: gSafeX + Math.cos(arcAngles[0]) * radius, y: gSafeY + Math.sin(arcAngles[0]) * radius };
                const endPt = { x: gSafeX + Math.cos(arcAngles[count - 1]) * radius, y: gSafeY + Math.sin(arcAngles[count - 1]) * radius };
                svgLayer.innerHTML = `
                    <defs>
                        <linearGradient id="arcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.2" />
                            <stop offset="50%" stop-color="#fbbf24" stop-opacity="0.75" />
                            <stop offset="100%" stop-color="#34d399" stop-opacity="0.2" />
                        </linearGradient>
                    </defs>
                    <path d="M ${startPt.x} ${startPt.y} A ${radius} ${radius} 0 0 1 ${endPt.x} ${endPt.y}"
                          fill="none" stroke="url(#arcGrad)" stroke-width="4" stroke-dasharray="8 6" />
                `;

                orbEls.forEach((orb, idx) => {
                    const ang = arcAngles[idx] ?? -Math.PI / 2;
                    orb.style.left = `${gSafeX + Math.cos(ang) * radius}px`;
                    orb.style.top = `${gSafeY + Math.sin(ang) * radius}px`;
                });
            } else if (style === 'scale') {
                // MODE 2 : DROITE GRADUÉE D'ORDRE DE GRANDEUR (Spécial 6ème, 2 à 6 graduations)
                const maxHalf = Math.min(310, this.largeur() * 0.42);
                const barHalfW = Math.min(maxHalf, Math.max(150, count * 46));
                const barY = Math.max(185, gSafeY - 82);
                const leftX = gSafeX - barHalfW;
                const rightX = gSafeX + barHalfW;

                pill.style.left = `${gSafeX}px`;
                pill.style.top = `${Math.max(102, barY - 76)}px`;

                const minV = this.astralChoices[0];
                const maxV = this.astralChoices[count - 1];
                const span = Math.max(1, maxV - minV);
                const rawFracs = this.astralChoices.map((v, idx) => {
                    const linear = idx / (count - 1);
                    const prop = (v - minV) / span;
                    return linear * 0.65 + prop * 0.35;
                });
                const minStep = 0.88 / (count - 1);
                for (let i = 1; i < rawFracs.length; i++) {
                    if (rawFracs[i] - rawFracs[i - 1] < minStep) {
                        rawFracs[i] = Math.min(1, rawFracs[i - 1] + minStep);
                    }
                }

                let ticksSVG = '';
                orbEls.forEach((orb, idx) => {
                    const px = leftX + rawFracs[idx] * (barHalfW * 2);
                    orb.style.left = `${px}px`;
                    orb.style.top = `${barY}px`;
                    ticksSVG += `<line x1="${px}" y1="${barY - 18}" x2="${px}" y2="${barY + 18}" stroke="#38bdf8" stroke-width="2" opacity="0.65" />`;
                });

                svgLayer.innerHTML = `
                    <line x1="${leftX - 24}" y1="${barY}" x2="${rightX + 24}" y2="${barY}" stroke="#38bdf8" stroke-width="3" opacity="0.75" />
                    <polygon points="${rightX + 30},${barY} ${rightX + 18},${barY - 6} ${rightX + 18},${barY + 6}" fill="#fbbf24" />
                    <text x="${leftX - 18}" y="${barY - 14}" fill="#94a3b8" font-size="11" font-weight="700" font-family="Inter, sans-serif">Plus petit</text>
                    <text x="${rightX - 36}" y="${barY - 14}" fill="#fde68a" font-size="11" font-weight="700" font-family="Inter, sans-serif">Plus grand</text>
                    ${ticksSVG}
                `;
            } else if (style === 'astrolabe') {
                // MODE 3 : ASTROLABE CIRCULAIRE (2 à 6 Pétales incurvés soudés autour du cristal)
                const outerR = this.largeur() < 640 ? 118 : (count >= 5 ? 148 : 136);
                const innerR = this.largeur() < 640 ? 48 : 56;
                const midR = (outerR + innerR) / 2;

                pill.style.left = `${gSafeX}px`;
                pill.style.top = `${Math.max(98, gSafeY - outerR - 62)}px`;

                const sectorStep = 360 / count;
                const gapDeg = count >= 5 ? 3 : 4;

                let petalsSVG = `<circle cx="${gSafeX}" cy="${gSafeY}" r="${innerR - 4}" fill="none" stroke="#fbbf24" stroke-width="2" stroke-dasharray="5 4" opacity="0.75" />`;
                for (let idx = 0; idx < count; idx++) {
                    const midDeg = -90 + idx * sectorStep;
                    const startDeg = midDeg - sectorStep / 2 + gapDeg / 2;
                    const endDeg = midDeg + sectorStep / 2 - gapDeg / 2;

                    const a1 = (startDeg * Math.PI) / 180;
                    const a2 = (endDeg * Math.PI) / 180;
                    const am = (midDeg * Math.PI) / 180;

                    const x1Out = gSafeX + Math.cos(a1) * outerR;
                    const y1Out = gSafeY + Math.sin(a1) * outerR;
                    const x2Out = gSafeX + Math.cos(a2) * outerR;
                    const y2Out = gSafeY + Math.sin(a2) * outerR;

                    const x2In = gSafeX + Math.cos(a2) * innerR;
                    const y2In = gSafeY + Math.sin(a2) * innerR;
                    const x1In = gSafeX + Math.cos(a1) * innerR;
                    const y1In = gSafeY + Math.sin(a1) * innerR;

                    const largeArc = (endDeg - startDeg) > 180 ? 1 : 0;
                    const isElim = this.eliminatedChoices.has(idx);
                    const dPath = `M ${x1Out} ${y1Out} A ${outerR} ${outerR} 0 ${largeArc} 1 ${x2Out} ${y2Out} L ${x2In} ${y2In} A ${innerR} ${innerR} 0 ${largeArc} 0 ${x1In} ${y1In} Z`;

                    petalsSVG += `<path d="${dPath}" data-petal-idx="${idx}"
                        fill="rgba(15, 23, 42, 0.84)" stroke="#38bdf8" stroke-width="2"
                        class="astrolabe-petal ${isElim ? 'astrolabe-petal-wrong' : ''}" />`;

                    const orb = orbEls[idx];
                    if (orb) {
                        orb.style.left = `${gSafeX + Math.cos(am) * midR}px`;
                        orb.style.top = `${gSafeY + Math.sin(am) * midR}px`;
                    }
                }
                svgLayer.innerHTML = petalsSVG;

                svgLayer.querySelectorAll('.astrolabe-petal').forEach(pEl => {
                    pEl.addEventListener('click', () => {
                        const idx = parseInt(pEl.getAttribute('data-petal-idx'), 10);
                        this.selectAstralOrb(idx, orbEls[idx]);
                    });
                });
            } else if (style === 'gems3d' || style === 'linked3d') {
                // MODE 4 & 6 : GEMMES EN ORBITE 3D (avec ou sans lien d'équation Origine + Calcul -> Résultat)
                const linkEls = this.racine.querySelectorAll('#astral-orbs-container .astral-link-tag');
                let linesSVG = '';
                const originAnchorWorld = this.guardianGroup.position.clone();
                originAnchorWorld.y += 1.05;
                const oScreen = this.projectWorldToScreen(originAnchorWorld);

                pill.style.left = `${gSafeX}px`;
                pill.style.top = `${Math.max(102, gSafeY - 148)}px`;

                this.orbitGems.forEach((gemObj, idx) => {
                    const labelWorld = gemObj.holder.position.clone();
                    labelWorld.y += 0.56;
                    const lScreen = this.projectWorldToScreen(labelWorld);
                    const orb = orbEls[idx];
                    if (orb) {
                        orb.style.left = `${lScreen.x}px`;
                        orb.style.top = `${lScreen.y}px`;
                    }

                    if (style === 'linked3d') {
                        const gemCenterScreen = this.projectWorldToScreen(gemObj.holder.position);
                        const midX = oScreen.x * 0.48 + gemCenterScreen.x * 0.52;
                        const midY = oScreen.y * 0.48 + gemCenterScreen.y * 0.52;
                        const linkTag = linkEls[idx];
                        if (linkTag) {
                            linkTag.style.left = `${midX}px`;
                            linkTag.style.top = `${midY}px`;
                        }
                        const isElim = this.eliminatedChoices.has(idx);
                        const strokeCol = isElim ? '#fb7185' : '#fbbf24';
                        const op = isElim ? '0.28' : '0.82';
                        linesSVG += `<line x1="${oScreen.x}" y1="${oScreen.y}" x2="${gemCenterScreen.x}" y2="${gemCenterScreen.y}" stroke="${strokeCol}" stroke-width="2.5" stroke-dasharray="5 4" opacity="${op}" />`;
                    }
                });

                svgLayer.innerHTML = linesSVG;
            } else if (style === 'target') {
                // MODE 5 : ROSACE DE VERROUILLAGE SUR LA DALLE CIBLE (2 à 6 runes)
                const targetEntry = this.tileMeshes.get(`${this.pendingAstralMove.tx},${this.pendingAstralMove.tz}`);
                const targetWorld = targetEntry ? targetEntry.group.position.clone() : guardianCenter;
                targetWorld.y += 0.35;
                const tScreen = this.projectWorldToScreen(targetWorld);
                const tSafeX = Math.max(155, Math.min(this.largeur() - 155, tScreen.x));
                const tSafeY = Math.max(195, Math.min(this.hauteur() - 140, tScreen.y));

                const baseR = this.largeur() < 640 ? 78 : 94;
                const radius = count >= 5 ? baseR + 14 : baseR;
                pill.style.left = `${tSafeX}px`;
                pill.style.top = `${Math.max(102, tSafeY - radius - 60)}px`;

                svgLayer.innerHTML = `
                    <circle cx="${tSafeX}" cy="${tSafeY}" r="${radius}" fill="none" stroke="#fbbf24" stroke-width="2" stroke-dasharray="6 6" opacity="0.7" />
                    <circle cx="${tSafeX}" cy="${tSafeY}" r="12" fill="none" stroke="#38bdf8" stroke-width="2.5" opacity="0.85" />
                `;

                orbEls.forEach((orb, idx) => {
                    const ang = -Math.PI / 2 + (idx / count) * Math.PI * 2;
                    orb.style.left = `${tSafeX + Math.cos(ang) * radius}px`;
                    orb.style.top = `${tSafeY + Math.sin(ang) * radius}px`;
                });
            }
        }

        // 2. Virgule Magnétique Glissante au-dessus du cristal
        if (this.pendingCommaMove) {
            const anchorWorld = this.guardianGroup.position.clone();
            anchorWorld.y += 1.85;
            const sc = this.projectWorldToScreen(anchorWorld);
            const safeX = Math.max(185, Math.min(this.largeur() - 185, sc.x));
            const safeY = Math.max(210, Math.min(this.hauteur() - 160, sc.y - 45));

            const card = this.racine.getElementById('comma-widget-card');
            card.style.left = `${safeX}px`;
            card.style.top = `${safeY}px`;
        }

        // 3. Étiquettes Éclair juste au-dessus du pont ciblé
        if (this.pendingBridgeMove) {
            const entry = this.tileMeshes.get(`${this.pendingBridgeMove.tx},${this.pendingBridgeMove.tz}`);
            const bridgeWorld = entry ? entry.group.position.clone() : this.guardianGroup.position.clone();
            bridgeWorld.y += 0.65;
            const sc = this.projectWorldToScreen(bridgeWorld);
            const safeX = Math.max(175, Math.min(this.largeur() - 175, sc.x));
            const safeY = Math.max(195, Math.min(this.hauteur() - 40, sc.y));

            const anchor = this.racine.getElementById('bridge-tags-anchor');
            if (anchor) {
                anchor.style.left = `${safeX}px`;
                anchor.style.top = `${safeY}px`;
            }
        }
    }

    // --- A. CHOIX FLUIDE (2 À 6 GEMMES / PROPOSITIONS EN 1 CLIC) ---
    generateAstralChoices(currentFixed, tile, expectedFixed, targetCount = 4) {
        const count = Math.max(2, Math.min(6, targetCount));
        const candidates = new Set([expectedFixed]);
        const addCand = (val) => {
            const rounded = Math.round(val);
            if (rounded !== expectedFixed && rounded >= 0 && rounded <= 100000 * SCALE) {
                candidates.add(rounded);
            }
        };

        if (tile.num && tile.den) {
            addCand(currentFixed / tile.den);
            addCand((currentFixed * tile.den) / tile.num);
            addCand(currentFixed + Math.round((tile.num / tile.den) * SCALE));
            addCand(expectedFixed + SCALE);
            addCand(expectedFixed - SCALE);
        } else if (tile.op === '+%' || tile.op === '-%') {
            const deltaDirect = toFixedMath(tile.val);
            addCand(tile.op === '+%' ? currentFixed + deltaDirect : currentFixed - deltaDirect);
            addCand(tile.op === '+%' ? currentFixed - (currentFixed * tile.val) / 100 : currentFixed + (currentFixed * tile.val) / 100);
            addCand(currentFixed + Math.round((currentFixed * 10) / 100));
            addCand(expectedFixed + 2 * SCALE);
        } else if (tile.op === '+' || tile.op === '-') {
            const delta = toFixedMath(tile.val);
            addCand(currentFixed + delta * 10);
            if (delta >= 10) addCand(currentFixed + Math.round(delta / 10));
            addCand(tile.op === '+' ? currentFixed - delta : currentFixed + delta);
            addCand(expectedFixed + (isIntegerFixed(expectedFixed) ? SCALE : Math.round(SCALE / 10)));
            addCand(expectedFixed - (isIntegerFixed(expectedFixed) ? SCALE : Math.round(SCALE / 10)));
        } else if (tile.op === '×' || tile.op === '÷') {
            const factor = toFixedMath(tile.val);
            addCand(tile.op === '×' ? currentFixed + factor : currentFixed - factor);
            addCand(expectedFixed + SCALE);
            if (expectedFixed > SCALE) addCand(expectedFixed - SCALE);
            addCand(expectedFixed + 2 * SCALE);
        }

        const offsets = [
            SCALE, -SCALE, 2 * SCALE, -2 * SCALE,
            Math.round(SCALE / 2), -Math.round(SCALE / 2),
            Math.round(SCALE / 10), -Math.round(SCALE / 10),
            Math.round(SCALE / 4), 5 * SCALE, 10 * SCALE
        ];
        let oi = 0;
        while (candidates.size < count && oi < offsets.length) {
            addCand(expectedFixed + offsets[oi++]);
        }
        const step = isIntegerFixed(expectedFixed) ? SCALE : Math.round(SCALE / 10);
        let mult = 1;
        while (candidates.size < count) {
            addCand(expectedFixed + mult * step);
            if (candidates.size < count) addCand(expectedFixed - mult * step);
            mult++;
        }

        const arr = Array.from(candidates).slice(0, count);
        arr.sort(() => Math.random() - 0.5);
        return arr;
    }

    openAstralRingOverlay(tx, tz, tile, simResult, nextMask) {
        this.pendingAstralMove = { tx, tz, tile, simResult, nextMask };
        this.eliminatedChoices = new Set();
        const expected = simResult.newValue;
        const choiceCount = this.getActiveChoiceCount();
        this.astralChoices = this.generateAstralChoices(this.currentValue, tile, expected, choiceCount);

        const tipEl = this.racine.getElementById('astral-tip-text');
        tipEl.classList.add('hidden');
        tipEl.textContent = '';

        this.renderAstralPrompt();
        this.racine.getElementById('astral-ring-overlay').classList.remove('hidden');
        sound.playTone(523.25, 0.12, 'sine', 0.08);
        this.updateBoardStates();
        this.updateFloatingOverlays();
    }

    renderAstralPrompt() {
        if (!this.pendingAstralMove) return;
        const { simResult } = this.pendingAstralMove;
        const style = this.answerDisplayStyle;
        const meta = this.getStyleMeta(style);

        // Si le joueur bascule sur la Droite Graduée 6ème, trier les valeurs par ordre croissant tout en conservant les réponses éliminées
        if (style === 'scale') {
            const paired = this.astralChoices.map((val, idx) => ({
                val,
                eliminated: this.eliminatedChoices.has(idx)
            }));
            paired.sort((a, b) => a.val - b.val);
            this.astralChoices = paired.map(p => p.val);
            this.eliminatedChoices = new Set(
                paired.map((p, idx) => (p.eliminated ? idx : -1)).filter(i => i !== -1)
            );
        }

        this.racine.getElementById('astral-mode-badge').textContent = meta.full;
        this.racine.getElementById('astral-expr-text').textContent = `${formatFR(this.currentValue)} ${simResult.expr} = ?`;

        this.racine.querySelectorAll('.live-style-btn').forEach(btn => {
            const active = btn.dataset.style === style;
            btn.className = active
                ? 'live-style-btn px-1.5 py-0.5 rounded-lg text-xs bg-cyan-500/35 border border-cyan-300 text-white cursor-pointer'
                : 'live-style-btn px-1.5 py-0.5 rounded-lg text-xs bg-slate-800/80 border border-white/10 text-slate-300 hover:text-white cursor-pointer';
        });

        this.racine.querySelectorAll('.live-count-btn').forEach(btn => {
            const active = btn.dataset.count === this.choiceCountMode;
            btn.className = active
                ? 'live-count-btn px-1.5 py-0.5 rounded-lg bg-amber-400/30 border border-amber-300 text-amber-200 cursor-pointer'
                : 'live-count-btn px-1.5 py-0.5 rounded-lg bg-slate-800/80 border border-white/10 text-slate-300 hover:text-white cursor-pointer';
        });

        if (style === 'gems3d' || style === 'linked3d') {
            this.buildOrbitGems3D();
        } else {
            this.clearOrbitGems();
        }

        const container = this.racine.getElementById('astral-orbs-container');
        container.innerHTML = '';
        const originText = formatFR(this.currentValue);
        const exprText = simResult.expr;

        // Nœuds auxiliaires pour Constellation & Prisme Réfracteur (Origine + Opération)
        if (style === 'constellation' || style === 'prism') {
            const origBadge = document.createElement('div');
            origBadge.id = 'astral-origin-node';
            origBadge.className = 'astral-orb bg-slate-950/95 border-2 border-cyan-400 rounded-full px-3 py-1 font-mono-num text-sm font-extrabold text-cyan-200 shadow-lg pointer-events-none';
            origBadge.textContent = originText;
            container.appendChild(origBadge);

            if (style === 'prism') {
                const prismBadge = document.createElement('div');
                prismBadge.id = 'astral-prism-node';
                prismBadge.className = 'astral-orb bg-slate-900/95 border border-amber-300 rounded-xl px-2.5 py-0.5 font-mono-num text-xs font-extrabold text-amber-200 shadow-lg pointer-events-none';
                prismBadge.textContent = exprText;
                container.appendChild(prismBadge);
            }
        }

        this.astralChoices.forEach((choiceFixed, index) => {
            const isEliminated = this.eliminatedChoices.has(index);
            const orb = document.createElement('button');
            orb.type = 'button';

            if (style === 'astrolabe') {
                orb.className = `astral-orb astral-choice-btn px-2.5 py-1 flex items-center justify-center font-mono-num text-sm sm:text-base font-extrabold text-white pointer-events-auto cursor-pointer ${isEliminated ? 'astral-orb-wrong rounded-full' : ''}`;
            } else if (style === 'gems3d' || style === 'linked3d') {
                orb.className = `astral-orb astral-choice-btn bg-slate-950/90 border border-amber-300/70 rounded-xl px-2.5 py-1 flex items-center justify-center font-mono-num text-sm sm:text-base font-extrabold text-white shadow-lg pointer-events-auto cursor-pointer ${isEliminated ? 'astral-orb-wrong' : ''}`;
            } else if (style === 'bridges') {
                orb.className = `astral-orb astral-choice-btn glass-panel rounded-xl min-w-[78px] h-[36px] px-2.5 flex items-center justify-center font-mono-num text-sm font-extrabold text-white border-2 border-emerald-300/80 shadow-lg pointer-events-auto cursor-pointer ${isEliminated ? 'astral-orb-wrong' : ''}`;
            } else if (style === 'constellation' || style === 'prism') {
                orb.className = `astral-orb astral-choice-btn glass-panel rounded-2xl min-w-[70px] h-[44px] px-3 flex items-center justify-center font-mono-num text-sm sm:text-base font-extrabold text-white border-2 border-amber-300/85 shadow-xl pointer-events-auto cursor-pointer ${isEliminated ? 'astral-orb-wrong' : ''}`;
            } else if (style === 'scale') {
                orb.className = `astral-orb astral-choice-btn glass-panel rounded-2xl min-w-[60px] h-[44px] px-3 flex items-center justify-center font-mono-num text-sm sm:text-base font-extrabold text-white border-2 border-cyan-300/85 shadow-xl pointer-events-auto cursor-pointer ${isEliminated ? 'astral-orb-wrong' : ''}`;
            } else {
                orb.className = `astral-orb astral-choice-btn glass-panel rounded-full min-w-[66px] h-[50px] px-3.5 flex items-center justify-center font-mono-num text-base sm:text-lg font-extrabold text-white border-2 border-cyan-300/80 shadow-xl pointer-events-auto cursor-pointer ${isEliminated ? 'astral-orb-wrong' : ''}`;
            }

            const gemPrefix = ['linked3d', 'constellation', 'bridges', 'prism'].includes(style) ? '💎 ' : '';
            orb.innerHTML = `<span class="text-[10px] text-cyan-300/80 mr-1 font-sans">${index + 1}.</span>${gemPrefix}${formatFR(choiceFixed)}`;
            orb.addEventListener('click', () => this.selectAstralOrb(index, orb));
            container.appendChild(orb);

            // Éléments de lien explicite (Origine + Calcul -> Gemme)
            if (style === 'linked3d') {
                const linkBadge = document.createElement('button');
                linkBadge.type = 'button';
                linkBadge.className = `astral-orb astral-link-tag bg-slate-900/95 border border-cyan-400/65 rounded-full px-2 py-0.5 font-mono-num text-[11px] font-bold text-amber-200 shadow-md pointer-events-auto cursor-pointer ${isEliminated ? 'opacity-40 line-through' : ''}`;
                linkBadge.textContent = `${originText} ${exprText}`;
                linkBadge.addEventListener('click', () => this.selectAstralOrb(index, orb));
                container.appendChild(linkBadge);
            } else if (style === 'constellation') {
                const opMid = document.createElement('button');
                opMid.type = 'button';
                opMid.className = `astral-orb astral-op-mid-node bg-slate-900/95 border border-amber-300/65 rounded-full px-2 py-0.5 font-mono-num text-[11px] font-bold text-amber-200 shadow pointer-events-auto cursor-pointer ${isEliminated ? 'opacity-35 line-through' : ''}`;
                opMid.textContent = exprText;
                opMid.addEventListener('click', () => this.selectAstralOrb(index, orb));
                container.appendChild(opMid);
            } else if (style === 'bridges') {
                const bOrig = document.createElement('div');
                bOrig.className = `astral-orb astral-bridge-orig bg-slate-950/90 border border-cyan-400/60 rounded-lg px-2 py-0.5 font-mono-num text-xs font-extrabold text-cyan-200 pointer-events-none ${isEliminated ? 'opacity-35' : ''}`;
                bOrig.textContent = originText;
                container.appendChild(bOrig);

                const bOp = document.createElement('button');
                bOp.type = 'button';
                bOp.className = `astral-orb astral-bridge-op bg-slate-900/95 border border-amber-300/65 rounded-lg px-2 py-0.5 font-mono-num text-xs font-bold text-amber-200 pointer-events-auto cursor-pointer ${isEliminated ? 'opacity-35 line-through' : ''}`;
                bOp.textContent = exprText;
                bOp.addEventListener('click', () => this.selectAstralOrb(index, orb));
                container.appendChild(bOp);
            }
        });

        this.updateFloatingOverlays();
    }

    selectAstralOrb(index, orbElement) {
        if (!this.pendingAstralMove || this.eliminatedChoices.has(index)) return;
        const chosenFixed = this.astralChoices[index];
        const { tx, tz, tile, simResult, nextMask } = this.pendingAstralMove;
        const expected = simResult.newValue;

        const reponse = { quoi: 'calcul', calcul: `${formatFR(this.currentValue)} ${simResult.expr}`,
            attendu: formatFR(expected), donne: formatFR(chosenFixed), tuile: tile,
            cle: `${this.levelData ? this.levelData.id : 'x'}|${this.movesCount}|${tx},${tz}` };
        if (chosenFixed === expected) {
            this.dire({ ...reponse, juste: true });
            this.closeAllInteractiveOverlays();
            this.executeValidatedMove(tx, tz, expected, nextMask, simResult.expr);
        } else {
            this.dire({ ...reponse, juste: false });
            this.calcErrorsCount++;
            this.eliminatedChoices.add(index);
            sound.playError();
            if (orbElement) orbElement.classList.add('astral-orb-wrong');

            // Mettre à jour le pétale d'astrolabe ou la gemme 3D si actifs
            const petal = this.racine.querySelector(`.astrolabe-petal[data-petal-idx="${index}"]`);
            if (petal) petal.classList.add('astrolabe-petal-wrong');
            if (this.orbitGems[index]) {
                this.orbitGems[index].mesh.material.color.setHex(0x9f1239);
                this.orbitGems[index].mesh.material.transparent = true;
                this.orbitGems[index].mesh.material.opacity = 0.3;
            }

            const tipEl = this.racine.getElementById('astral-tip-text');
            let tip = `Pas ${formatFR(chosenFixed)} ! Calcule bien avant de choisir.`;
            if (tile.num && tile.den) {
                tip = `Astuce : divise ${formatFR(this.currentValue)} par ${tile.den}, puis × ${tile.num}.`;
            } else if (tile.op === '+%' || tile.op === '-%') {
                tip = `Astuce : 25 % = ÷ 4 et 20 % = ÷ 5.`;
            } else if (!isIntegerFixed(this.currentValue) || !isIntegerFixed(toFixedMath(tile.val))) {
                tip = `Astuce : aligne bien les dixièmes et centièmes !`;
            }
            tipEl.textContent = tip;
            tipEl.classList.remove('hidden');
        }
    }

    // --- B. VIRGULE MAGNÉTIQUE GLISSANTE (×10, ×100, ÷10, ÷100) ---
    createCommaModel(fixedVal) {
        const rawStr = formatFR(Math.abs(fixedVal));
        const parts = rawStr.split(',');
        const intDigits = parts[0].split('');
        const fracDigits = parts[1] ? parts[1].split('') : [];

        const digits = ['0', '0', ...intDigits, ...fracDigits, '0', '0'];
        const initialCommaPos = 2 + intDigits.length;
        return {
            digits,
            commaPos: initialCommaPos,
            minPos: 1,
            maxPos: digits.length - 1
        };
    }

    evaluateCommaModel(model) {
        const leftRaw = model.digits.slice(0, model.commaPos).join('');
        const rightRaw = model.digits.slice(model.commaPos).join('');
        const cleanInt = leftRaw.replace(/^0+/, '') || '0';
        const cleanFrac = rightRaw.replace(/0+$/, '');
        const displayStr = cleanFrac.length > 0 ? `${cleanInt},${cleanFrac}` : cleanInt;
        const fixedVal = parseFRInput(displayStr);
        return { displayStr, fixedVal };
    }

    openSlidingCommaOverlay(tx, tz, tile, simResult, nextMask) {
        this.pendingCommaMove = { tx, tz, tile, simResult, nextMask };
        this.commaState = this.createCommaModel(this.currentValue);

        this.racine.getElementById('comma-expr-header').textContent = `${formatFR(this.currentValue)} ${simResult.expr}`;
        const fb = this.racine.getElementById('comma-feedback');
        fb.classList.add('hidden');
        fb.textContent = '';

        this.renderCommaRail();
        this.racine.getElementById('sliding-comma-overlay').classList.remove('hidden');
        sound.playTone(587.33, 0.12, 'sine', 0.08);
        this.updateBoardStates();
        this.updateFloatingOverlays();
    }

    renderCommaRail() {
        if (!this.commaState) return;
        const rail = this.racine.getElementById('comma-rail');
        rail.innerHTML = '';

        const { digits, commaPos } = this.commaState;

        digits.forEach((d, idx) => {
            if (idx >= 1) {
                const isCommaHere = idx === commaPos;
                const slot = document.createElement('button');
                slot.type = 'button';
                slot.dataset.slotIdx = String(idx);
                if (isCommaHere) {
                    slot.className = 'mx-0.5 w-6 h-11 rounded-lg bg-amber-400 text-slate-950 font-mono-num text-2xl font-black flex items-center justify-center shadow-lg shadow-amber-400/50 scale-110 transition-transform cursor-grab';
                    slot.textContent = ',';
                } else {
                    slot.className = 'mx-0.5 w-3.5 h-10 rounded hover:bg-cyan-400/25 flex items-center justify-center text-slate-600 hover:text-cyan-300 text-xs transition-colors cursor-pointer';
                    slot.textContent = '·';
                }
                slot.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.setCommaPosition(idx);
                });
                rail.appendChild(slot);
            }

            const isLeadingZero = idx < commaPos - 1 && digits.slice(0, idx + 1).every(ch => ch === '0');
            const isTrailingZero = idx >= commaPos && digits.slice(idx).every(ch => ch === '0');
            const isDimmed = isLeadingZero || isTrailingZero;

            const digitSpan = document.createElement('span');
            digitSpan.className = `font-mono-num text-2xl sm:text-3xl font-extrabold px-1 transition-colors ${isDimmed ? 'text-slate-600' : 'text-white'}`;
            digitSpan.textContent = d;
            rail.appendChild(digitSpan);
        });

        const evalRes = this.evaluateCommaModel(this.commaState);
        this.racine.getElementById('comma-preview-val').textContent = evalRes.displayStr;
    }

    setCommaPosition(newPos) {
        if (!this.commaState) return;
        const clamped = Math.max(this.commaState.minPos, Math.min(this.commaState.maxPos, newPos));
        if (clamped !== this.commaState.commaPos) {
            this.commaState.commaPos = clamped;
            sound.playTone(740, 0.04, 'sine', 0.05);
            this.renderCommaRail();
        }
    }

    validateSlidingComma() {
        if (!this.pendingCommaMove || !this.commaState) return;
        const { tx, tz, tile, simResult, nextMask } = this.pendingCommaMove;
        const evalRes = this.evaluateCommaModel(this.commaState);
        const expected = simResult.newValue;

        const reponse = { quoi: 'virgule', calcul: `${formatFR(this.currentValue)} ${simResult.expr}`,
            attendu: formatFR(expected), donne: evalRes.displayStr, tuile: tile,
            cle: `${this.levelData ? this.levelData.id : 'x'}|${this.movesCount}|${tx},${tz}` };
        if (evalRes.fixedVal === expected) {
            this.dire({ ...reponse, juste: true });
            this.closeAllInteractiveOverlays();
            this.executeValidatedMove(tx, tz, expected, nextMask, simResult.expr);
        } else {
            this.dire({ ...reponse, juste: false });
            this.calcErrorsCount++;
            sound.playError();
            const card = this.racine.getElementById('comma-widget-card');
            card.classList.remove('comma-shake');
            void card.offsetWidth;
            card.classList.add('comma-shake');

            const ranks = tile.val === 100 ? 2 : 1;
            const dirText = tile.op === '×' ? 'la droite (le nombre grandit)' : 'la gauche (le nombre diminue)';
            const fb = this.racine.getElementById('comma-feedback');
            fb.textContent = `❌ ${evalRes.displayStr} n'est pas exact : ${simResult.expr} décale la virgule de ${ranks} rang${ranks > 1 ? 's' : ''} vers ${dirText}.`;
            fb.classList.remove('hidden');
        }
    }

    // --- C. ÉTIQUETTES ÉCLAIR AU-DESSUS DES PONTS ---
    openBridgeTagsOverlay(tx, tz, tile, isSatisfied) {
        this.pendingBridgeMove = { tx, tz, tile, isSatisfied };
        this.racine.getElementById('bridge-tag-val').textContent = formatFR(this.currentValue);
        this.racine.getElementById('bridge-tag-cond').textContent = tile.cond;
        const fb = this.racine.getElementById('bridge-feedback');
        fb.classList.add('hidden');

        const valStr = formatFR(this.currentValue);
        const cond = tile.cond;
        let options = [];

        if (isSatisfied) {
            let goodReason = `Oui, ${valStr} vérifie "${cond}".`;
            if (cond === 'PAIR') goodReason = `Oui, ${valStr} se termine par 0, 2, 4, 6 ou 8.`;
            else if (cond === 'IMPAIR') goodReason = `Oui, ${valStr} se termine par 1, 3, 5, 7 ou 9.`;
            else if (cond === 'DIV. 3') goodReason = `Oui, la somme de ses chiffres est un multiple de 3.`;
            else if (cond === 'DIV. 5') goodReason = `Oui, ${valStr} se termine par 0 ou 5.`;
            else if (cond === 'DIV. 9') goodReason = `Oui, la somme de ses chiffres est un multiple de 9.`;
            else if (cond === 'DIV. 4') goodReason = `Oui, ${valStr} est un multiple de 4.`;
            else if (cond === 'ENTIER') goodReason = `Oui, aucun chiffre non nul après la virgule.`;
            else if (cond === 'DÉCIMAL') goodReason = `Oui, il possède une partie décimale non nulle.`;
            else if (cond.includes('< x <')) goodReason = `Oui, ${valStr} est bien compris entre les deux bornes.`;

            options = [
                { text: goodReason, correct: true },
                { text: `Non, ${valStr} ne vérifie pas "${cond}".`, correct: false },
                { text: `Oui, car tout nombre > 1 vérifie "${cond}".`, correct: false }
            ];
        } else {
            options = [
                { text: `Pont fermé : ${valStr} ne vérifie pas "${cond}".`, correct: true },
                { text: `Pont ouvert : ${valStr} vérifie "${cond}".`, correct: false }
            ];
        }

        options.sort(() => Math.random() - 0.5);
        this.bridgeOptions = options;

        const listEl = this.racine.getElementById('bridge-choices-list');
        listEl.innerHTML = '';
        options.forEach((opt, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'glass-button rounded-xl px-3 py-2 text-left text-xs font-semibold text-slate-100 border-purple-300/35 hover:border-purple-300 shadow-lg cursor-pointer';
            btn.innerHTML = `<span class="text-purple-300 font-bold mr-1.5">${idx + 1}.</span>${opt.text}`;
            btn.addEventListener('click', () => this.selectBridgeTag(idx));
            listEl.appendChild(btn);
        });

        this.racine.getElementById('bridge-tags-overlay').classList.remove('hidden');
        this.updateBoardStates();
        this.updateFloatingOverlays();
    }

    selectBridgeTag(idx) {
        if (!this.pendingBridgeMove || !this.bridgeOptions[idx]) return;
        const opt = this.bridgeOptions[idx];
        const fb = this.racine.getElementById('bridge-feedback');
        const pb = this.pendingBridgeMove;
        const bonne = this.bridgeOptions.find(o => o.correct) || {};
        this.dire({ quoi: 'pont', juste: !!opt.correct, tuile: pb.tile,
            calcul: `${formatFR(this.currentValue)} vérifie-t-il « ${pb.tile.cond} » ?`,
            attendu: bonne.text || '', donne: opt.text || '',
            cle: `${this.levelData ? this.levelData.id : 'x'}|${this.movesCount}|${pb.tx},${pb.tz}` });

        if (!opt.correct) {
            this.calcErrorsCount++;
            sound.playError();
            fb.textContent = `❌ Inexact : vérifie bien ${formatFR(this.currentValue)} par rapport à "${this.pendingBridgeMove.tile.cond}".`;
            fb.classList.remove('hidden');
            return;
        }

        const { tx: bx, tz: bz, isSatisfied: ok, tile } = this.pendingBridgeMove;
        this.closeAllInteractiveOverlays();
        if (ok) {
            sound.playBridge();
            this.executeValidatedMove(bx, bz, this.currentValue, this.usedMask, '');
        } else {
            this.showToast(`🌉 Bien vu ! Le pont reste abaissé tant que ton nombre ne vérifie pas "${tile.cond}".`);
        }
    }

    // ====================================================================
    // VICTOIRE CAMPAGNE & DÉFI INFINI
    // ====================================================================
    handleVictory() {
        this.isVictory = true;
        sound.playVictory();
        this.spawnVictoryParticles();

        const par = this.levelData.par || this.movesCount;
        let stars = 1;
        if (this.movesCount <= par && this.calcErrorsCount === 0) stars = 3;
        else if (this.movesCount <= par + 2) stars = 2;
        this.dire({ quoi: 'portail', juste: true, mode: this.mode, etoiles: stars,
            niveau: this.levelData.id, titre: this.levelData.title || '',
            erreurs: this.calcErrorsCount, coups: this.movesCount });

        if (this.mode === 'campaign') {
            const prevBest = this.savedStars[this.levelData.id] || 0;
            if (stars > prevBest) {
                this.savedStars[this.levelData.id] = stars;
                ecrireStockage('prisma6_v3_stars', JSON.stringify(this.savedStars));
            }
            this.racine.getElementById('victory-badge').textContent = `Chapitre ${this.levelData.chapter} • Niveau ${this.levelData.id}`;
            this.racine.getElementById('victory-title').textContent = this.levelData.title;
            this.racine.getElementById('btn-victory-next').textContent =
                this.currentLevelIdx + 1 < CAMPAIGN_LEVELS.length ? 'Niveau Suivant →' : 'Terminer 🏆';
        } else {
            this.endlessSolved++;
            const pts = stars * 100 + Math.max(0, 50 - this.calcErrorsCount * 15);
            this.endlessScore += pts;
            if (this.endlessScore > this.bestEndless) {
                this.bestEndless = this.endlessScore;
                ecrireStockage('prisma6_endless_best', String(this.bestEndless));
            }
            this.racine.getElementById('victory-badge').textContent = `Défi Infini • Portail #${this.endlessSolved}`;
            this.racine.getElementById('victory-title').textContent = `+${pts} points !`;
            this.racine.getElementById('btn-victory-next').textContent = 'Portail Suivant 🚀';
        }

        this.racine.getElementById('victory-stars').textContent = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
        this.racine.getElementById('victory-moves').textContent = `${this.movesCount} coup${this.movesCount > 1 ? 's' : ''} (Par : ${par})`;

        const accEl = this.racine.getElementById('victory-accuracy');
        if (this.calcErrorsCount === 0) {
            accEl.textContent = '100 % sans erreur ✨';
            accEl.className = 'font-bold text-emerald-300';
        } else {
            accEl.textContent = `${this.calcErrorsCount} essai${this.calcErrorsCount > 1 ? 's' : ''} corrigé${this.calcErrorsCount > 1 ? 's' : ''}`;
            accEl.className = 'font-bold text-amber-300';
        }

        this.racine.getElementById('victory-equation').textContent = this.equationSteps.join('  ');

        const modal = this.racine.getElementById('modal-victory');
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    }

    spawnVictoryParticles() {
        const geo = new THREE.OctahedronGeometry(0.11, 0);
        const colors = [0xfbbf24, 0x38bdf8, 0x34d399, 0xc084fc];
        for (let i = 0; i < 36; i++) {
            const mat = new THREE.MeshBasicMaterial({ color: colors[i % colors.length] });
            const mesh = new THREE.Mesh(geo, mat);
            mesh.position.copy(this.guardianGroup.position);
            mesh.position.y += 0.8;
            const angle = (i / 36) * Math.PI * 2;
            const speed = 2.2 + Math.random() * 2.5;
            this.scene.add(mesh);
            this.particles.push({
                mesh,
                vx: Math.cos(angle) * speed,
                vy: 3.2 + Math.random() * 2.5,
                vz: Math.sin(angle) * speed,
                life: 1.4
            });
        }
    }

    // ====================================================================
    // INTERFACE UTILISATEUR, ÉCRANS & INFOBULLES
    // ====================================================================
    showScreen(name) {
        const screens = {
            menu: this.racine.getElementById('screen-menu'),
            levels: this.racine.getElementById('screen-levels'),
            endless: this.racine.getElementById('screen-endless'),
            hud: this.racine.getElementById('screen-hud')
        };
        Object.entries(screens).forEach(([k, el]) => {
            if (!el) return;
            if (k === name) {
                el.classList.remove('hidden');
                el.classList.add('flex');
            } else {
                el.classList.add('hidden');
                el.classList.remove('flex');
            }
        });
    }

    renderLevelsGrid() {
        const grid = this.racine.getElementById('levels-grid');
        grid.innerHTML = '';

        let totalStars = 0;
        CAMPAIGN_LEVELS.forEach(lvl => {
            totalStars += this.savedStars[lvl.id] || 0;
        });
        this.racine.getElementById('total-stars-count').textContent = totalStars;

        // Un chapitre, ou une LISTE de chapitres cochés par le professeur
        // (remarque 145, voir js/games/prisma.js).
        const choix = this.selectedChapterFilter;
        const filtered = choix === 'all'
            ? CAMPAIGN_LEVELS
            : CAMPAIGN_LEVELS.filter(l => (Array.isArray(choix) ? choix : [choix]).includes(String(l.chapter)));

        filtered.forEach(lvl => {
            const idx = CAMPAIGN_LEVELS.findIndex(item => item.id === lvl.id);
            const stars = this.savedStars[lvl.id] || 0;
            const card = document.createElement('button');
            card.type = 'button';
            card.className = 'glass-button rounded-2xl p-3.5 text-left flex flex-col justify-between gap-2 cursor-pointer';
            card.innerHTML = `
                <div class="flex items-center justify-between gap-2">
                    <span class="text-[11px] font-bold uppercase tracking-wider text-cyan-300">Ch.${lvl.chapter} • Niv. ${lvl.id}</span>
                    <span class="text-xs">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</span>
                </div>
                <div>
                    <div class="font-bold text-sm text-white">${lvl.title}</div>
                    <div class="text-[11px] text-slate-400 mt-0.5">${lvl.concept}</div>
                </div>
                <div class="flex items-center justify-between text-[11px] pt-1 border-t border-white/10 text-slate-300">
                    <span>Départ : <strong class="font-mono-num text-white">${formatFR(toFixedMath(lvl.startVal))}</strong></span>
                    ${lvl.maxMoves ? `<span class="text-amber-300 font-bold">⚡ ${lvl.maxMoves} coups</span>` : ''}
                    <span>Cible : <strong class="font-mono-num text-amber-300">${formatFR(toFixedMath(lvl.targetVal))}</strong></span>
                </div>
            `;
            card.addEventListener('click', () => {
                this.currentLevelIdx = idx;
                this.showScreen('hud');
                this.loadLevel(CAMPAIGN_LEVELS[idx], true);
            });
            grid.appendChild(card);
        });
    }

    updateHUD() {
        if (!this.levelData) return;

        this.racine.getElementById('hud-chapter-label').textContent =
            this.mode === 'endless'
                ? `Défi Infini • ${this.levelData.subtitle}`
                : `Chapitre ${this.levelData.chapter} (${this.levelData.chapterName}) • Niveau ${this.levelData.id}`;
        this.racine.getElementById('hud-level-title').textContent = this.levelData.title;
        this.racine.getElementById('hud-current-val').textContent = formatFR(this.currentValue);
        this.racine.getElementById('hud-target-val').textContent = formatFR(toFixedMath(this.levelData.targetVal));
        this.racine.getElementById('hud-moves').textContent = this.movesCount;
        this.racine.getElementById('hud-par').textContent = this.levelData.par || 3;
        this.racine.getElementById('hud-equation-strip').textContent = this.equationSteps.join('  ');

        // Compteur de déplacements limités lorsqu'un plafond de coups est actif
        const limitPill = this.racine.getElementById('hud-moves-limit-pill');
        const endlessLimitPill = this.racine.getElementById('hud-endless-limit-pill');
        if (this.levelData.maxMoves) {
            const rem = Math.max(0, this.levelData.maxMoves - this.movesCount);
            const label = `⚡ ${rem} / ${this.levelData.maxMoves} restant${rem > 1 ? 's' : ''}`;
            const pillStyle = rem === 0
                ? 'px-2 py-0.5 rounded-full bg-rose-500/30 border border-rose-400 text-rose-200 font-bold'
                : (rem === 1
                    ? 'px-2 py-0.5 rounded-full bg-amber-500/30 border border-amber-400 text-amber-200 font-bold'
                    : 'px-2 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/50 text-cyan-200 font-bold');
            if (limitPill) {
                limitPill.textContent = label;
                limitPill.className = pillStyle;
            }
            if (endlessLimitPill) {
                endlessLimitPill.textContent = label;
                endlessLimitPill.className = pillStyle;
            }
        } else {
            if (limitPill) limitPill.classList.add('hidden');
            if (endlessLimitPill) endlessLimitPill.classList.add('hidden');
        }

        const calcPill = this.racine.getElementById('hud-calc-mode-pill');
        calcPill.textContent = this.activeCalcMode ? '✨ Calcul Fluide' : '🧭 Mode Libre';
        calcPill.className = this.activeCalcMode ? 'text-emerald-300 hover:underline font-semibold cursor-pointer' : 'text-cyan-300 hover:underline font-semibold cursor-pointer';

        const endlessCalcPill = this.racine.getElementById('hud-endless-calc-pill');
        if (endlessCalcPill) {
            endlessCalcPill.textContent = this.activeCalcMode ? '✨ Calcul' : '🧭 Libre';
            endlessCalcPill.className = this.activeCalcMode ? 'text-emerald-300 hover:underline font-semibold cursor-pointer' : 'text-cyan-300 hover:underline font-semibold cursor-pointer';
        }

        const activeCount = this.getActiveChoiceCount();
        const countText = this.choiceCountMode === 'prog'
            ? `📈 2→6 (${activeCount}) ↻`
            : `💎 ×${activeCount} ↻`;
        const countBtn = this.racine.getElementById('hud-count-cycle-btn');
        if (countBtn) countBtn.textContent = countText;
        const endlessCountBtn = this.racine.getElementById('hud-endless-count-btn');
        if (endlessCountBtn) endlessCountBtn.textContent = countText;

        if (this.mode === 'endless') {
            this.racine.getElementById('hud-stats-campaign').classList.add('hidden');
            this.racine.getElementById('hud-stats-endless').classList.remove('hidden');
            this.racine.getElementById('hud-stats-endless').classList.add('flex');
            this.racine.getElementById('hud-endless-solved').textContent = this.endlessSolved;
            this.racine.getElementById('hud-endless-score').textContent = this.endlessScore;
        } else {
            this.racine.getElementById('hud-stats-campaign').classList.remove('hidden');
            this.racine.getElementById('hud-stats-endless').classList.add('hidden');
            this.racine.getElementById('hud-stats-endless').classList.remove('flex');
        }
    }

    showToast(msg) {
        const el = this.racine.getElementById('toast-banner');
        el.textContent = msg;
        el.classList.remove('hidden');
        if (this.toastTimeout) clearTimeout(this.toastTimeout);
        this.toastTimeout = setTimeout(() => {
            el.classList.add('hidden');
        }, 3400);
    }

    showTooltip(clientX, clientY, tile, key) {
        const tt = this.racine.getElementById('tile-tooltip');
        const mathEl = this.racine.getElementById('tooltip-math');
        const noteEl = this.racine.getElementById('tooltip-note');

        if (tile.type === 'start') {
            mathEl.textContent = `Dalle Départ (${formatFR(toFixedMath(this.levelData.startVal))})`;
            noteEl.textContent = 'Point de départ du Gardien';
        } else if (tile.type === 'goal') {
            const tgt = formatFR(toFixedMath(tile.targetVal));
            mathEl.textContent = `Portail de Sortie (= ${tgt})`;
            noteEl.textContent = this.currentValue === toFixedMath(tile.targetVal)
                ? '✓ Condition remplie !'
                : `Atteins ${tgt} pour ouvrir le portail`;
        } else if (tile.type === 'bridge') {
            mathEl.textContent = `Pont Mécanique [${tile.cond}]`;
            noteEl.textContent = this.activeCalcMode
                ? 'Clique pour inspecter et justifier le passage'
                : (checkBridgeCondition(this.currentValue, tile.cond) ? '✓ Pont relevé' : '✕ Pont abaissé');
        } else if (tile.type === 'op') {
            const cIdx = this.consumableIndexMap.get(key);
            const isUsed = cIdx !== undefined && ((this.usedMask >> cIdx) & 1) === 1;
            if (tile.op === 'none' || isUsed) {
                mathEl.textContent = 'Dalle Neutre';
                noteEl.textContent = 'Aucune opération active';
            } else {
                const sim = computeTileOperation(this.currentValue, tile);
                mathEl.textContent = `Opération : ${sim.expr} ${tile.consumable ? '[1×]' : '[∞]'}`;
                noteEl.textContent = this.activeCalcMode
                    ? 'Clique pour calculer le nouveau résultat'
                    : (sim.valid ? `Résultat : ${formatFR(sim.newValue)}` : sim.reason);
            }
        }

        tt.style.left = `${Math.min(this.largeur() - 230, clientX - this.bord().left + 14)}px`;
        tt.style.top = `${Math.min(this.hauteur() - 75, clientY - this.bord().top + 14)}px`;
        tt.classList.remove('hidden');
    }

    hideTooltip() {
        const tt = this.racine.getElementById('tile-tooltip');
        if (tt) tt.classList.add('hidden');
    }

    moveByScreenDirection(dir) {
        const dirs = [
            { dx: 1, dz: 0 },
            { dx: -1, dz: 0 },
            { dx: 0, dz: 1 },
            { dx: 0, dz: -1 }
        ];
        const originScreen = this.projectWorldToScreen(this.guardianGroup.position);
        let bestDir = dirs[0];
        let bestScore = -Infinity;

        dirs.forEach(d => {
            const testWorld = this.guardianGroup.position.clone().add(new THREE.Vector3(d.dx * 2.25, 0, d.dz * 2.25));
            const sc = this.projectWorldToScreen(testWorld);
            const vx = sc.x - originScreen.x;
            const vy = sc.y - originScreen.y;
            let score = 0;
            if (dir === 'up') score = -vy;
            else if (dir === 'down') score = vy;
            else if (dir === 'left') score = -vx;
            else if (dir === 'right') score = vx;

            if (score > bestScore) {
                bestScore = score;
                bestDir = d;
            }
        });

        this.tryMoveTo(this.playerPos.x + bestDir.dx, this.playerPos.z + bestDir.dz);
    }

    // ====================================================================
    // ÉVÉNEMENTS SOURIS, TACTILE & CLAVIER
    // ====================================================================
    initEvents() {
        const redimensionner = () => {
            if (this.arrete) return;
            this.camera.aspect = this.largeur() / this.hauteur();
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(this.largeur(), this.hauteur());
            this.updateFloatingOverlays();
        };
        this.ecouter(window, 'resize', redimensionner);
        if (window.ResizeObserver) {
            const oeil = new ResizeObserver(redimensionner);
            oeil.observe(this.racine.host);
            this.detacheurs.push(() => oeil.disconnect());
        }

        // Accueil : Choix Mode Calcul Fluide vs Mode Libre
        this.racine.getElementById('btn-mode-calc').addEventListener('click', () => this.setActiveCalcMode(true));
        this.racine.getElementById('btn-mode-free').addEventListener('click', () => this.setActiveCalcMode(false));

        // Navigation Accueil -> Campagne / Défi Infini / Mémo / Son
        this.racine.getElementById('btn-open-campaign').addEventListener('click', () => {
            this.renderLevelsGrid();
            this.showScreen('levels');
        });
        this.racine.getElementById('btn-back-from-levels').addEventListener('click', () => this.showScreen('menu'));

        this.racine.getElementById('btn-open-endless').addEventListener('click', () => {
            this.racine.getElementById('endless-best-display').textContent = `${this.bestEndless} pt`;
            this.showScreen('endless');
        });
        this.racine.getElementById('btn-back-from-endless').addEventListener('click', () => this.showScreen('menu'));

        this.racine.getElementById('btn-open-memo').addEventListener('click', () => {
            this.racine.getElementById('modal-memo').classList.remove('hidden');
            this.racine.getElementById('modal-memo').classList.add('flex');
        });
        this.racine.getElementById('btn-hud-memo').addEventListener('click', () => {
            this.racine.getElementById('modal-memo').classList.remove('hidden');
            this.racine.getElementById('modal-memo').classList.add('flex');
        });
        this.racine.getElementById('btn-close-memo').addEventListener('click', () => {
            this.racine.getElementById('modal-memo').classList.add('hidden');
            this.racine.getElementById('modal-memo').classList.remove('flex');
        });

        this.racine.getElementById('btn-menu-sound').addEventListener('click', () => {
            sound.muted = !sound.muted;
            this.racine.getElementById('menu-sound-icon').textContent = sound.muted ? '🔇' : '🔊';
            this.racine.getElementById('menu-sound-label').textContent = sound.muted ? 'Son coupé' : 'Son activé';
        });

        // Filtres de chapitres
        this.racine.querySelectorAll('.chap-filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.selectedChapterFilter = btn.dataset.chap;
                this.racine.querySelectorAll('.chap-filter-btn').forEach(b => {
                    b.className = b === btn
                        ? 'chap-filter-btn btn-gold rounded-xl px-3 py-1.5 cursor-pointer'
                        : 'chap-filter-btn glass-button rounded-xl px-3 py-1.5 text-slate-200 cursor-pointer';
                });
                this.renderLevelsGrid();
            });
        });

        // Configuration Défi Infini
        this.racine.querySelectorAll('.endless-theme-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.endlessTheme = btn.dataset.theme;
                this.racine.querySelectorAll('.endless-theme-btn').forEach(b => {
                    b.className = b === btn
                        ? 'endless-theme-btn btn-cyan rounded-xl p-2.5 text-left cursor-pointer'
                        : 'endless-theme-btn glass-button rounded-xl p-2.5 text-left text-slate-200 cursor-pointer';
                });
            });
        });

        this.racine.querySelectorAll('.endless-diff-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.endlessDiff = parseInt(btn.dataset.diff, 10);
                this.racine.querySelectorAll('.endless-diff-btn').forEach(b => {
                    b.className = b === btn
                        ? 'endless-diff-btn btn-gold rounded-xl py-2.5 px-2 text-center cursor-pointer'
                        : 'endless-diff-btn glass-button rounded-xl py-2.5 px-2 text-center text-slate-200 cursor-pointer';
                });
            });
        });

        this.racine.getElementById('btn-start-endless').addEventListener('click', () => {
            this.endlessSolved = 0;
            this.endlessScore = 0;
            const lvl = generateValidatedEndlessLevel(this.endlessTheme, this.endlessDiff, 1);
            this.showScreen('hud');
            this.loadLevel(lvl, false);
        });

        // Actions HUD
        this.racine.getElementById('btn-hud-menu').addEventListener('click', () => {
            this.mode = 'menu';
            this.closeAllInteractiveOverlays();
            this.showScreen('menu');
        });
        this.racine.getElementById('btn-overview').addEventListener('click', () => {
            if (this.mode === 'menu') return;
            this.overviewTimer = 2.6;
            this.camTargetDistance = this.overviewDistance;
            this.camTargetElevation = 0.94;
            this.showToast("🗺️ Vue d'ensemble du sanctuaire");
        });
        this.racine.getElementById('btn-undo').addEventListener('click', () => this.undoMove());
        this.racine.getElementById('btn-restart').addEventListener('click', () => this.restartLevel());
        this.racine.getElementById('btn-hint').addEventListener('click', () => this.triggerHint());

        // Ardoise de brouillon
        this.racine.getElementById('btn-scratchpad').addEventListener('click', () => {
            this.racine.getElementById('modal-scratchpad').classList.remove('hidden');
            this.racine.getElementById('modal-scratchpad').classList.add('flex');
        });
        this.racine.getElementById('btn-close-scratchpad').addEventListener('click', () => {
            this.racine.getElementById('modal-scratchpad').classList.add('hidden');
            this.racine.getElementById('modal-scratchpad').classList.remove('flex');
        });
        this.racine.getElementById('btn-clear-scratchpad').addEventListener('click', () => {
            this.racine.getElementById('scratchpad-area').value = '';
        });

        // Bascule rapide Calcul Fluide / Mode Libre depuis le HUD
        const toggleHudMode = () => {
            this.setActiveCalcMode(!this.activeCalcMode);
            this.closeAllInteractiveOverlays();
            this.showToast(this.activeCalcMode
                ? '✨ Mode Calcul Fluide activé.'
                : '🧭 Mode Libre activé : déplace le cristal librement sans calcul.');
        };
        this.racine.getElementById('hud-calc-mode-pill').addEventListener('click', toggleHudMode);
        this.racine.getElementById('hud-endless-calc-pill').addEventListener('click', toggleHudMode);

        // Boutons des 3 mécaniques fluides & sélecteur 2..6 gemmes
        this.racine.getElementById('btn-cancel-astral').addEventListener('click', () => this.closeAllInteractiveOverlays());
        this.racine.querySelectorAll('.style-select-btn').forEach(btn => {
            btn.addEventListener('click', () => this.setAnswerDisplayStyle(btn.dataset.style));
        });
        this.racine.querySelectorAll('.live-style-btn').forEach(btn => {
            btn.addEventListener('click', () => this.setAnswerDisplayStyle(btn.dataset.style));
        });
        this.racine.querySelectorAll('.count-select-btn').forEach(btn => {
            btn.addEventListener('click', () => this.setChoiceCountMode(btn.dataset.count));
        });
        this.racine.querySelectorAll('.live-count-btn').forEach(btn => {
            btn.addEventListener('click', () => this.setChoiceCountMode(btn.dataset.count));
        });
        this.racine.getElementById('hud-style-cycle-btn').addEventListener('click', () => this.cycleAnswerDisplayStyle());
        this.racine.getElementById('hud-endless-style-btn').addEventListener('click', () => this.cycleAnswerDisplayStyle());
        this.racine.getElementById('hud-count-cycle-btn').addEventListener('click', () => this.cycleChoiceCountMode());
        this.racine.getElementById('hud-endless-count-btn').addEventListener('click', () => this.cycleChoiceCountMode());
        this.setActiveCalcMode(this.activeCalcMode);
        this.setAnswerDisplayStyle(this.answerDisplayStyle);
        this.setChoiceCountMode(this.choiceCountMode);

        this.racine.getElementById('btn-cancel-comma').addEventListener('click', () => this.closeAllInteractiveOverlays());
        this.racine.getElementById('btn-comma-left').addEventListener('click', () => {
            if (this.commaState) this.setCommaPosition(this.commaState.commaPos - 1);
        });
        this.racine.getElementById('btn-comma-right').addEventListener('click', () => {
            if (this.commaState) this.setCommaPosition(this.commaState.commaPos + 1);
        });
        this.racine.getElementById('btn-comma-validate').addEventListener('click', () => this.validateSlidingComma());
        this.racine.getElementById('btn-close-bridge').addEventListener('click', () => this.closeAllInteractiveOverlays());

        // Glissement tactile / souris sur le rail de la Virgule Magnétique
        const commaRail = this.racine.getElementById('comma-rail');
        let isDraggingComma = false;
        const updateCommaFromPointer = (clientX) => {
            if (!this.commaState) return;
            const rect = commaRail.getBoundingClientRect();
            const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
            const range = this.commaState.maxPos - this.commaState.minPos;
            const targetSlot = this.commaState.minPos + Math.round(ratio * range);
            this.setCommaPosition(targetSlot);
        };
        commaRail.addEventListener('pointerdown', (e) => {
            isDraggingComma = true;
            commaRail.setPointerCapture(e.pointerId);
            updateCommaFromPointer(e.clientX);
        });
        commaRail.addEventListener('pointermove', (e) => {
            if (isDraggingComma) updateCommaFromPointer(e.clientX);
        });
        commaRail.addEventListener('pointerup', (e) => {
            if (isDraggingComma) {
                isDraggingComma = false;
                commaRail.releasePointerCapture(e.pointerId);
            }
        });
        commaRail.addEventListener('pointercancel', () => {
            isDraggingComma = false;
        });

        // Croix directionnelle tactile
        this.racine.querySelectorAll('.dpad-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.moveByScreenDirection(btn.dataset.dir);
            });
        });

        // Modale Victoire
        this.racine.getElementById('btn-victory-levels').addEventListener('click', () => {
            this.racine.getElementById('modal-victory').classList.add('hidden');
            this.racine.getElementById('modal-victory').classList.remove('flex');
            if (this.mode === 'campaign') {
                this.renderLevelsGrid();
                this.showScreen('levels');
            } else {
                this.showScreen('endless');
            }
        });
        this.racine.getElementById('btn-victory-replay').addEventListener('click', () => {
            this.racine.getElementById('modal-victory').classList.add('hidden');
            this.racine.getElementById('modal-victory').classList.remove('flex');
            this.restartLevel();
        });
        this.racine.getElementById('btn-victory-next').addEventListener('click', () => {
            this.racine.getElementById('modal-victory').classList.add('hidden');
            this.racine.getElementById('modal-victory').classList.remove('flex');
            if (this.mode === 'campaign') {
                if (this.currentLevelIdx + 1 < CAMPAIGN_LEVELS.length) {
                    this.currentLevelIdx++;
                    this.loadLevel(CAMPAIGN_LEVELS[this.currentLevelIdx], true);
                } else {
                    this.renderLevelsGrid();
                    this.showScreen('levels');
                }
            } else {
                const nextLvl = generateValidatedEndlessLevel(this.endlessTheme, this.endlessDiff, this.endlessSolved + 1);
                this.loadLevel(nextLvl, false);
            }
        });

        // Contrôles Caméra & Clic sur les dalles 3D
        const domElem = this.renderer.domElement;
        let pointerDown = false;
        let hasDragged = false;
        let startX = 0;
        let startY = 0;

        domElem.addEventListener('pointerdown', (e) => {
            pointerDown = true;
            hasDragged = false;
            startX = e.clientX;
            startY = e.clientY;
        });

        this.ecouter(window, 'pointermove', (e) => {
            if (pointerDown) {
                const dx = e.clientX - startX;
                const dy = e.clientY - startY;
                if (Math.abs(dx) > 10 || Math.abs(dy) > 10) {
                    hasDragged = true;
                    this.hideTooltip();
                }
                if (hasDragged) {
                    this.camTargetAzimuth -= (e.movementX || 0) * 0.007;
                    this.camTargetElevation = Math.max(0.32, Math.min(1.38, this.camTargetElevation + (e.movementY || 0) * 0.006));
                }
            } else if (this.pendingAstralMove && (this.answerDisplayStyle === 'gems3d' || this.answerDisplayStyle === 'linked3d')) {
                this.hoveredGemIdx = this.raycastOrbitGem(e.clientX, e.clientY);
                this.racine.host.style.cursor = this.hoveredGemIdx !== -1 ? 'pointer' : 'default';
            } else if (this.mode !== 'menu' && !this.pendingAstralMove && !this.pendingCommaMove && !this.pendingBridgeMove) {
                const hit = this.raycastTile(e.clientX, e.clientY);
                if (hit) {
                    this.showTooltip(e.clientX, e.clientY, hit.entry.data, hit.key);
                } else {
                    this.hideTooltip();
                }
            }
        });

        this.ecouter(window, 'pointerup', (e) => {
            if (!pointerDown) return;
            pointerDown = false;
            if (!hasDragged && this.mode !== 'menu') {
                if (this.pendingAstralMove && (this.answerDisplayStyle === 'gems3d' || this.answerDisplayStyle === 'linked3d')) {
                    const gemIdx = this.raycastOrbitGem(e.clientX, e.clientY);
                    if (gemIdx !== -1) {
                        const orbs = this.racine.querySelectorAll('#astral-orbs-container .astral-choice-btn');
                        this.selectAstralOrb(gemIdx, orbs[gemIdx]);
                        return;
                    }
                }
                const hit = this.raycastTile(e.clientX, e.clientY);
                if (hit) {
                    this.tryMoveTo(hit.entry.data.x, hit.entry.data.z);
                }
            }
        });

        domElem.addEventListener('wheel', (e) => {
            e.preventDefault();
            this.camTargetDistance = Math.max(7.5, Math.min(20, this.camTargetDistance + e.deltaY * 0.008));
        }, { passive: false });

        // Contrôles Clavier
        this.ecouter(window, 'keydown', (e) => {
            if (this.racine.activeElement === this.racine.getElementById('scratchpad-area')) return;

            // Raccourcis du Choix Fluide (touches 1-6 ou Échap)
            if (this.pendingAstralMove) {
                if (['1', '2', '3', '4', '5', '6'].includes(e.key)) {
                    const idx = parseInt(e.key, 10) - 1;
                    if (idx < this.astralChoices.length) {
                        e.preventDefault();
                        const orbs = this.racine.querySelectorAll('#astral-orbs-container .astral-choice-btn');
                        this.selectAstralOrb(idx, orbs[idx]);
                    }
                    return;
                } else if (e.key === 'Escape') {
                    e.preventDefault();
                    this.closeAllInteractiveOverlays();
                    return;
                }
            }

            // Raccourcis de la Virgule Glissante (Flèches Gauche/Droite, Entrée, Échap)
            if (this.pendingCommaMove) {
                if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'q' || e.key.toLowerCase() === 'a') {
                    e.preventDefault();
                    this.setCommaPosition(this.commaState.commaPos - 1);
                    return;
                } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
                    e.preventDefault();
                    this.setCommaPosition(this.commaState.commaPos + 1);
                    return;
                } else if (e.key === 'Enter') {
                    e.preventDefault();
                    this.validateSlidingComma();
                    return;
                } else if (e.key === 'Escape') {
                    e.preventDefault();
                    this.closeAllInteractiveOverlays();
                    return;
                }
            }

            // Raccourcis des Étiquettes Ponts (touches 1-3 ou Échap)
            if (this.pendingBridgeMove) {
                if (['1', '2', '3'].includes(e.key)) {
                    e.preventDefault();
                    this.selectBridgeTag(parseInt(e.key, 10) - 1);
                    return;
                } else if (e.key === 'Escape') {
                    e.preventDefault();
                    this.closeAllInteractiveOverlays();
                    return;
                }
            }

            if (this.mode === 'menu') return;

            const k = e.key.toLowerCase();
            if (e.key === 'ArrowUp' || k === 'z' || k === 'w') {
                if (k === 'z' && (e.ctrlKey || e.metaKey)) {
                    e.preventDefault();
                    this.undoMove();
                } else {
                    e.preventDefault();
                    this.moveByScreenDirection('up');
                }
            } else if (e.key === 'ArrowDown' || k === 's') {
                e.preventDefault();
                this.moveByScreenDirection('down');
            } else if (e.key === 'ArrowLeft' || k === 'q' || k === 'a') {
                e.preventDefault();
                this.moveByScreenDirection('left');
            } else if (e.key === 'ArrowRight' || k === 'd') {
                e.preventDefault();
                this.moveByScreenDirection('right');
            } else if (e.key === 'Backspace') {
                e.preventDefault();
                this.undoMove();
            } else if (k === 'r') {
                e.preventDefault();
                this.restartLevel();
            } else if (k === 'h') {
                e.preventDefault();
                this.triggerHint();
            } else if (k === 'v') {
                e.preventDefault();
                this.racine.getElementById('btn-overview').click();
            }
        });
    }

    raycastTile(clientX, clientY) {
        this.pointerNDC.x = ((clientX - this.bord().left) / this.largeur()) * 2 - 1;
        this.pointerNDC.y = -((clientY - this.bord().top) / this.hauteur()) * 2 + 1;
        this.raycaster.setFromCamera(this.pointerNDC, this.camera);

        const meshes = [];
        this.tileMeshes.forEach(entry => meshes.push(entry.mesh));
        const intersects = this.raycaster.intersectObjects(meshes, false);
        if (intersects.length > 0) {
            const key = intersects[0].object.userData.tileKey;
            const entry = this.tileMeshes.get(key);
            if (entry) return { key, entry };
        }
        return null;
    }

    raycastOrbitGem(clientX, clientY) {
        if (!this.orbitGems || this.orbitGems.length === 0) return -1;
        this.pointerNDC.x = ((clientX - this.bord().left) / this.largeur()) * 2 - 1;
        this.pointerNDC.y = -((clientY - this.bord().top) / this.hauteur()) * 2 + 1;
        this.raycaster.setFromCamera(this.pointerNDC, this.camera);

        const gemMeshes = this.orbitGems.map(g => g.mesh);
        const intersects = this.raycaster.intersectObjects(gemMeshes, false);
        if (intersects.length > 0) {
            return intersects[0].object.userData.gemIdx;
        }
        return -1;
    }

    // ====================================================================
    // CE QUE LE LOGICIEL AJOUTE — voir js/games/prisma.js
    // ====================================================================
    /** Un écouteur sur la fenêtre, détaché à la sortie du jeu. */
    ecouter(cible, type, f, opts) {
        cible.addEventListener(type, f, opts);
        this.detacheurs.push(() => cible.removeEventListener(type, f, opts));
    }
    /** La boîte du jeu, et non la fenêtre : il vit sous l'en-tête de la séance. */
    bord() { return this.racine.host.getBoundingClientRect(); }
    largeur() { return Math.max(1, this.racine.host.clientWidth || 1); }
    hauteur() { return Math.max(1, this.racine.host.clientHeight || 1); }
    /** Ce que le jeu dit au logiciel : une réponse, un portail franchi. */
    dire(r) {
        if (this.options && typeof this.options.surReponse === 'function') {
            try { this.options.surReponse(r); } catch (e) { /* le jeu continue */ }
        }
    }
    /** La boucle d'animation — celle de la page d'origine, arrêtable. */
    demarrer() {
        let avant = performance.now();
        const pas = (now) => {
            if (this.arrete) return;
            this.raf = requestAnimationFrame(pas);
            const dt = Math.min(0.05, (now - avant) / 1000);
            avant = now;
            this.update(dt, now / 1000);
        };
        this.raf = requestAnimationFrame(pas);
    }
    /** Tout arrêter : la boucle, les écouteurs, la carte graphique, le son. */
    arreter() {
        if (this.arrete) return;
        this.arrete = true;
        if (this.raf) cancelAnimationFrame(this.raf);
        this.detacheurs.splice(0).forEach(f => { try { f(); } catch (e) { /* déjà parti */ } });
        clearTimeout(this.toastTimeout);
        try {
            this.scene.traverse((o) => {
                if (o.geometry) o.geometry.dispose();
                const m = o.material;
                (Array.isArray(m) ? m : (m ? [m] : [])).forEach((x) => { if (x.map) x.map.dispose(); x.dispose(); });
            });
            this.renderer.dispose();
            if (this.renderer.forceContextLoss) this.renderer.forceContextLoss();
        } catch (e) { /* rien à libérer */ }
        try { if (sound.ctx && sound.ctx.state !== 'closed') sound.ctx.suspend(); } catch (e) { /* muet */ }
    }

    // ====================================================================
    // BOUCLE D'ANIMATION 3D
    // ====================================================================
    update(dt, elapsed) {
        // Rotation lente sur l'écran d'accueil
        if (this.mode === 'menu') {
            this.camTargetAzimuth += dt * 0.14;
        }

        // Décompte de la vue panoramique d'introduction
        if (this.overviewTimer > 0 && this.mode !== 'menu') {
            this.overviewTimer = Math.max(0, this.overviewTimer - dt);
            if (this.overviewTimer === 0) {
                this.camTargetDistance = 12.4;
                this.camTargetElevation = 0.78;
            }
        }

        // Interpolation douce de la caméra orbitale
        this.camAzimuth += (this.camTargetAzimuth - this.camAzimuth) * Math.min(1, dt * 6);
        this.camElevation += (this.camTargetElevation - this.camElevation) * Math.min(1, dt * 6);
        this.camDistance += (this.camTargetDistance - this.camDistance) * Math.min(1, dt * 6);

        let targetLook = this.playerWorldPos;
        if (this.mode === 'menu' || this.overviewTimer > 0.45) {
            targetLook = this.boardCenter;
        } else if (this.overviewTimer > 0) {
            const blend = this.overviewTimer / 0.45;
            targetLook = this.playerWorldPos.clone().lerp(this.boardCenter, blend);
        }

        // RECUL : posé par le logiciel en portrait (voir « cadragePrisma »,
        // prismaRegles.js) ; 1 partout ailleurs, et le jeu est alors le sien.
        const distance = this.camDistance * (this.recul || 1);
        const cx = targetLook.x + distance * Math.cos(this.camElevation) * Math.sin(this.camAzimuth);
        const cy = targetLook.y + distance * Math.sin(this.camElevation);
        const cz = targetLook.z + distance * Math.cos(this.camElevation) * Math.cos(this.camAzimuth);
        this.camera.position.set(cx, cy, cz);
        this.camera.lookAt(targetLook.x, targetLook.y + 0.4, targetLook.z);

        // Mouvement sauté du Gardien Cristallin
        if (this.moveAnimProgress < 1) {
            this.moveAnimProgress = Math.min(1, this.moveAnimProgress + dt * 5.2);
            const t = this.moveAnimProgress;
            const smooth = t * t * (3 - 2 * t);
            this.playerWorldPos.lerpVectors(this.playerStartPos, this.playerTargetPos, smooth);
            this.playerWorldPos.y = 0.28 + Math.sin(t * Math.PI) * 0.65;
        } else {
            this.playerWorldPos.y = 0.28 + Math.sin(elapsed * 2.6) * 0.05;
        }

        this.guardianGroup.position.copy(this.playerWorldPos);
        this.guardianCrystal.rotation.y += dt * 1.4;
        this.guardianRing.rotation.z += dt * 1.8;

        // Animation des Gemmes en Orbite 3D (avec lien d'équation en mode Gemmes Liées)
        if (this.pendingAstralMove && (this.answerDisplayStyle === 'gems3d' || this.answerDisplayStyle === 'linked3d') && this.orbitGems.length > 0) {
            const orbitRadius = this.answerDisplayStyle === 'linked3d' ? 1.95 : 1.65;
            const originPos = new THREE.Vector3(
                this.guardianGroup.position.x,
                this.guardianGroup.position.y + 0.85,
                this.guardianGroup.position.z
            );
            this.orbitGems.forEach((gemObj) => {
                const ang = gemObj.baseAngle + elapsed * 0.42;
                gemObj.holder.position.set(
                    this.guardianGroup.position.x + Math.cos(ang) * orbitRadius,
                    this.guardianGroup.position.y + 0.95 + Math.sin(elapsed * 2.5 + gemObj.idx) * 0.08,
                    this.guardianGroup.position.z + Math.sin(ang) * orbitRadius
                );
                if (gemObj.linkLine) {
                    const posAttr = gemObj.linkLine.geometry.attributes.position;
                    posAttr.setXYZ(0, originPos.x, originPos.y, originPos.z);
                    posAttr.setXYZ(1, gemObj.holder.position.x, gemObj.holder.position.y, gemObj.holder.position.z);
                    posAttr.needsUpdate = true;
                }
                const isHovered = this.hoveredGemIdx === gemObj.idx;
                gemObj.mesh.rotation.y += dt * (isHovered ? 4.5 : 1.8);
                const targetScale = isHovered ? 1.28 : 1.0;
                gemObj.holder.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), Math.min(1, dt * 10));
            });
        }

        // Animation des ponts mécaniques (élévation / abaissement)
        this.tileMeshes.forEach(entry => {
            entry.currentY += (entry.targetY - entry.currentY) * Math.min(1, dt * 8);
            entry.group.position.y = entry.currentY;
        });

        // Flottement léger des piliers de fond
        if (this.bgPillars) {
            this.bgPillars.forEach(p => {
                p.mesh.position.y = p.baseY + Math.sin(elapsed * 0.7 + p.phase) * 0.35;
            });
        }

        // Particules de victoire
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.life -= dt;
            if (p.life <= 0) {
                this.scene.remove(p.mesh);
                this.particles.splice(i, 1);
            } else {
                p.vy -= 9.8 * dt;
                p.mesh.position.x += p.vx * dt;
                p.mesh.position.y += p.vy * dt;
                p.mesh.position.z += p.vz * dt;
                p.mesh.rotation.x += dt * 5;
                p.mesh.rotation.y += dt * 5;
            }
        }

        this.renderer.render(this.scene, this.camera);
        this.updateFloatingOverlays();
    }
}


