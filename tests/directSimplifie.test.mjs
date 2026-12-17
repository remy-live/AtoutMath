// LE DIRECT SIMPLIFIÉ — refonte 2, remarque 208.
//
// Rémy : « il faut changer cette interface vieille et surchargé. Je veux du
// très simple, ergonomique », puis, devant la maquette : « on coche le ou les
// élèves et on fait l'action », et « on fait disparaitre les doublons, sauf le
// pdf ».
//
// MESURÉ (tools/tmp/directAvant.mjs, une classe de six) : 37 boutons à l'écran
// à 1440 px avant, 16 après ; à 390 px, le premier élève à 1 228 px avant,
// 660 après. Les gestes, eux, se mesurent à la sonde (tools/tmp/directGestes.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';

const JS = sansCommentaires(readFileSync(new URL('../js/ui/espaceClasses.js', import.meta.url), 'utf8'));
const CSS = readFileSync(new URL('../css/ui.css', import.meta.url), 'utf8');
const fonction = (nom) => {
    const a = JS.indexOf(`function ${nom}(`);
    assert.ok(a > 0, `la fonction « ${nom} » a disparu`);
    const b = JS.indexOf('\nfunction ', a + 10);
    return JS.slice(a, b > a ? b : undefined);
};

test('une ligne d\'élève ne porte plus « mot » ni « indice » : ils sont dans sa fiche', () => {
    const rang = fonction('rangHtml');
    assert.doesNotMatch(rang, /data-mot-eleve=/, 'le « mot » est revenu sur chaque ligne');
    assert.doesNotMatch(rang, /data-indice-eleve=/, 'l\'« indice » est revenu sur chaque ligne');
    assert.doesNotMatch(rang, /data-profil-eleve=/, 'le « profil » est revenu sur chaque ligne');
    const fiche = fonction('ficheHtml');
    assert.match(fiche, /data-mot-eleve=/);
    assert.match(fiche, /data-indice-eleve=/);
    assert.match(fiche, /data-profil-eleve=/, 'le profil doit avoir rejoint la fiche');
});

test('cocher des élèves fait paraître leurs gestes en bas, sans redessiner', () => {
    assert.match(fonction('barreDesChoisisHtml'), /data-choisis-mot[\s\S]*data-outil="calc"[\s\S]*data-choisis-rien/);
    assert.match(JS, /if \(d\.choix !== undefined\) \{[\s\S]{0,900}majBarreDesChoisis\(\);\s*return;/,
        'cocher ne met plus la barre à jour');
    assert.match(JS, /\[data-choisis-rien\], \[data-choisis-mot\]/, 'les crochets de la barre ne sont plus aiguillés');
    assert.match(CSS, /\.dir-choisis\[hidden\] \{ display: none !important; \}/);
});

test('les neuf outils sont dans « Outils ▾ », et la croix referme sans rien rouvrir', () => {
    const barre = fonction('barrePiloteHtml');
    assert.match(barre, /OUTILS_DE_LHEURE\.filter\(o => o\.cle !== 'jeux'\)/);
    assert.match(JS, /if \(d\.outilFermer !== undefined\) \{\s*vue\.outil = '';/,
        'la croix doit poser \'\' : null rouvrirait le chrono ou le défi qui tourne');
});

test('le panneau ne prend la colonne de droite que quand il est ouvert', () => {
    assert.match(JS, /const avecPanneau = pilote\.includes\('class="ec-pilote-panneau"'\);/);
    assert.match(CSS, /\.ec-direct\.dir\.dir--panneau \.ec-pilote-panneau \{\s*grid-column: 2;/);
    // L'ANCIEN ASCENSEUR DE LA COLONNE coupait le menu « Outils » (mesuré).
    assert.match(CSS, /\.ec-direct\.dir:not\(\.ec-direct--tuiles\) > \.ec-pilote \{\s*overflow: visible; max-height: none;/);
});

test('Ranger et Montrer sont deux menus qui disent leur choix', () => {
    assert.match(JS, /Ranger : <b data-dir-libelle-ordre>/);
    assert.match(JS, />Montrer : <b>\$\{esc\(formeActuelle\.mot\)\}<\/b>/);
    assert.match(JS, /if \(lib && o\) lib\.textContent = o\.mot;/, 'le menu Ranger ne dit plus son choix');
});

test('l\'erreur fréquente ne paraît qu\'à partir de trois élèves, et se projette', () => {
    // Rémy : seuil à trois, « Ok ». Le serveur le garde aussi
    // (api/lib/erreursDeLHeure.php, éprouvé par tools/testApi.php).
    const f = fonction('erreurFrequenteHtml');
    assert.match(f, /if \(!ef \|\| !ef\.exemple \|\| !\(ef\.eleves >= 3\)\) return '';/);
    assert.match(f, /afficherEnColonnes\(x\.question\)/, 'la question doit passer par afficherEnColonnes');
    assert.match(JS, /\$\{erreurFrequenteHtml\(vue\.direct\.erreurFrequente\)\}/);
    assert.match(JS, /if \(d\.erreurTableau !== undefined\) \{/, '« Au tableau » n\'est plus aiguillé');
});

// REMARQUE 214 — la critique des maquettes, acceptée par Rémy : « je suis
// d'accord mais il faut qu'elle soit accessible ».
test('une pastille ne paraît que si l\'état sort de l\'ordinaire', () => {
    const p = fonction('pastillesDEtat');
    for (const ordinaire of ['Maison ouverte', 'Catalogue ouvert', 'Bac à sable ouvert', 'Étapes dans l\'ordre']) {
        assert.ok(!p.includes(ordinaire), `« ${ordinaire} » est l'état ordinaire : pas de pastille`);
    }
    assert.match(p, /if \(info\.hors_seance\)/);
    assert.match(p, /if \(info\.locked\)/);
    assert.match(p, /return p\.length\s*\?/, 'rien d\'inhabituel : pas même une rangée vide');
});

test('chaque état, ordinaire ou non, reste dans « Outils ▾ » avec son état écrit', () => {
    const m = fonction('etatsDuMenu');
    assert.match(m, /data-pause=/, 'le catalogue s\'ouvre et se ferme depuis le menu');
    assert.match(m, /data-outil="etapes"/);
    assert.match(fonction('barrePiloteHtml'), /\$\{etatsDuMenu\(info, onglet\)\}\$\{menu\}/);
});

test('un signe dans chaque case de la grille, pas seulement une couleur', () => {
    const g = fonction('grilleHtml');
    assert.match(g, /'reussie': '✓', 'ratee': '✗', 'en-cours': '…'/);
    assert.match(g, /vite \? '⏱'/);
});

test('sur tablette, la grille ne montre que trois étapes, et glisse', () => {
    const g = fonction('grilleHtml');
    assert.match(g, /window\.innerWidth < 1024/);
    assert.match(g, /fenetreDeLaGrille\(total, etapeDeLaClasse\(g\.sur, g\.colonnes\)\)/);
    assert.match(g, /const pied = colonnes\.map/, 'le pied suit les colonnes montrées');
    assert.match(JS, /\[data-grd-glisser\]/, 'le crochet « ‹ › » est branché');
    assert.match(CSS, /\.grd-glisse \{/);
});

test('l\'en-tête de la classe tient sur une ligne', () => {
    assert.match(fonction('classeHtml'), /class="ec-tete clt-ligne"/);
    assert.match(CSS, /\.clt-ligne \.ec-onglets \{ margin-left: auto; \}/);
});

// LE DIRECT AU TÉLÉPHONE, comme la maquette validée (remarque 215). Rémy :
// « super pour téléphone ».
test('au téléphone : la fiche monte du bas, deux gestes au bandeau, pas de grille d\'office', () => {
    const f = fonction('ficheHtml');
    assert.match(f, /class="ec-fiche-fond" data-fiche=/, 'un fond qui referme la fiche');
    assert.match(f, /class="ec-fiche-fermer" data-fiche=/, 'une croix qui la referme');
    assert.match(CSS, /body\.mobile-view \.ec-rang-hote--ouverte \.ec-fiche \{\s*position: fixed; left: 0; right: 0; bottom: 0;/);
    assert.match(CSS, /body\.mobile-view \.dir-bande-gestes > \.dir-geste\[data-outil="mot"\],/);
    assert.match(fonction('gestesDuTelephone'), /data-outil="mot"[\s\S]*data-outil="jeux"/);
    assert.match(JS, /vue\.formeDuDirect === 'auto' && !auTelephone/);
    assert.match(fonction('rangHtml'), /av\.etat === 'fini' \? '✓'/, 'un signe devant le score');
});

// RÉMY, 17 décembre : « TRUC HYPER GRAVE. J'ai mis une séance en direct
// pourtant l'élève a eu ce message » — « C'est fermé pour le moment ». Maison
// fermée, aucune séance imposée, et le bandeau disait « Ils font : … ».
test('sans séance imposée, le bandeau le dit, propose de la mettre en direct, et alerte si la maison est fermée', () => {
    const b = fonction('barrePiloteHtml');
    assert.match(b, /seance \? esc\(seance\) : 'Aucune séance en direct'/);
    assert.ok(!/`Ils font : \$\{/.test(b), '« Ils font : … » se lisait comme une séance en cours');
    assert.match(b, /\$\{seance \? '' : boutonMettreEnDirect\(\)\}/);
    assert.match(b, /\$\{alerteMaisonSansSeance\(info\)\}/);
    assert.match(fonction('alerteMaisonSansSeance'), /if \(!info\.hors_seance \|\| info\.impose_path_id\) return '';/);
    // L'IDENTIFIANT IMPOSÉ VIENT DE « LES SÉANCES » : celui de l'avancement est
    // la copie de l'élève, et le serveur répondait 404.
    assert.match(fonction('boutonMettreEnDirect'), /data-mettre-en-cours="\$\{esc\(s\.pathId\)\}"/);
});
