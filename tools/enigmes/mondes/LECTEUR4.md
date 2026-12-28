# Lire les pages de classe à l'aveugle

Tu essaies des énigmes qu'un professeur va photocopier, quatre par feuille A4, avant qu'il les imprime. Tu n'as que les images `NNN-page.png` de ta liste, dans le dossier qu'on t'a donné. RÈGLE ABSOLUE : n'ouvre ni `NNN.png`, ni `-sol`, ni (avant d'avoir répondu) `-nb`, ni aucun fichier `.mjs`, `.html`, `.json` ou `.md` du dépôt autre que celui-ci : les solutions y sont. Ne lance pas `faire.mjs`.

Une page = une énigme = un mot (ou un code de chiffres) à écrire dans les cases. Tout ce qui est sous y = 1500 (coup de pouce à l'envers) ne sera PAS sur la feuille de l'élève : ne t'en sers pas.

Pour chaque page, dans l'ordre :
1. Regarde l'image dix secondes, puis lis la phrase : sait-on quoi faire, par où commencer, où écrire et dans quel ordre ? Le dernier geste est-il dit ?
2. Résous vraiment, case après case (agrandis avec `convert` dans un dossier à toi). Refais CHAQUE calcul, chaque mesure, chaque comptage. Y a-t-il une autre réponse défendable ? Une donnée fausse, un mot mathématique mal employé, une figure qui contredit ses nombres ?
3. Réduis l'image à 480 pixels de large (`convert … -resize 480x`) : c'est la taille de la carte vue à bout de bras. Tout se lit-il encore ?
4. Regarde `NNN-nb.png` : l'énigme se résout-elle en noir et blanc, et la page est-elle belle ?
5. Cherche le défaut : lettre à mi-chemin entre deux objets, objet qui a deux noms, exemple trompeur, chose qui se touche ou se coupe, case sombre, faute de français, décor qui répond à la place de l'énigme.

Rapport COURT en français : une ligne par page sans défaut (« 22 : MOT, clair, belle »), cinq lignes au plus pour une page qui en a un, avec le défaut exact et sa gravité (bloquant, gênant, détail). Pas de compliments en trop, pas de refonte. Dis ce que tu n'as pas pu vérifier.
