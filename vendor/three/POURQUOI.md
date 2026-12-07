# three.js r128 — pourquoi il est là

Rémy, 7 décembre : « j'ai fait ce jeu » — PRISMA 6ème, l'Architecte des
Nombres, un parcours en 3D construit sur three.js r128. À la question « l'intégrer
au catalogue, avec un jeu de classe, ou seulement un avis ? », il a répondu :
« L'intégrer au catalogue ».

Le jeu chargeait three.js depuis cdnjs ; la politique de sécurité du logiciel
(`script-src 'self'`) le refuse, et une salle derrière un filtre ne l'atteindrait
pas. Il est donc servi avec l'application, comme jsPDF et Skulpt.

- Version : **0.128.0**, exactement celle du jeu — une autre version changerait
  des noms (`Geometry` disparaît après r125, des constantes bougent) sous un
  code qu'on n'a pas écrit.
- Fichier : `build/three.min.js` du paquet npm `three@0.128.0`, tel quel
  (603 445 octets, sha256
  `9274bbcec8d96168626c732b5d31c775aa8cfb7eaa0599bec0c175908a2c1ce2`).
- Licence : MIT, à côté (`LICENSE`).
- Chargé **à l'ouverture du jeu seulement** (`chargerThree`,
  js/games/prisma.js), et gardé dans le cache hors ligne (`sw.js`).
