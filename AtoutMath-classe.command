#!/bin/bash
# ATOUTMATH EN CLASSE, SANS INTERNET — double-cliquez ce fichier sur le Mac.
#
# RÉMY : « on cree un réseau wifi sans internet et des tablettes avec accès à ce wifi on peut jouer en réseau ? »
#
# Ce Mac devient le serveur de la classe : les tablettes reliées au même Wi-Fi tapent l'adresse affichée, et tout marche comme
# en ligne (classes, séances, direct, jeux à plusieurs), sans rien qui sorte de la salle.
#
# LA PREMIÈRE FOIS, À LA MAISON : il faut Internet une minute, pour aller chercher PHP (14 Mo), que les Mac n'ont plus. Ensuite,
# plus jamais. Les données restent dans ~/Library/Application Support/AtoutMath : changer de version d'AtoutMath n'y touche pas.
#
# Pour arrêter : fermez la fenêtre du Terminal.

cd "$(dirname "$0")" || exit 1
RACINE="$PWD"
DONNEES="${ATOUTMATH_DONNEES:-$HOME/Library/Application Support/AtoutMath}"
VERSION=8.4.23
SOURCE="https://dl.static-php.dev/static-php-cli/common"
dire() { printf '\n  %s\n' "$1"; }
finir() { dire "$1"; printf '\n  Appuyez sur Entrée pour fermer.'; read -r _; exit 1; }

mkdir -p "$DONNEES" || finir "Impossible d'écrire dans $DONNEES"
chmod 700 "$DONNEES"

# ── PHP : celui du Mac s'il en a un qui convient, sinon le nôtre ────────────
convient() { "$1" -r 'exit(PHP_VERSION_ID >= 80100 && extension_loaded("pdo_sqlite") && extension_loaded("openssl") && extension_loaded("mbstring") ? 0 : 1);' >/dev/null 2>&1; }
PHP=""
for p in "$DONNEES/php-$VERSION" "$(command -v php)"; do
    if [ -n "$p" ] && convient "$p"; then PHP="$p"; break; fi
done
if [ -z "$PHP" ]; then
    # L'EMPREINTE EST ÉCRITE ICI : un fichier abîmé en route, ou qui n'est pas celui qu'on a vérifié, ne se lance pas.
    case "$(uname -s)-$(uname -m)" in
        Darwin-arm64)  GENRE=macos-aarch64; EMPREINTE=bba286e442796dbd420d778a016e2817b31d5036d11b3ba316d19a60de912cdc ;;
        Darwin-x86_64) GENRE=macos-x86_64;  EMPREINTE=bd1c20f355e73a9f807b24ba62fd98f3a57bc08d063ebb3aa6393909e01ce89e ;;
        Linux-x86_64)  GENRE=linux-x86_64;  EMPREINTE=1aeed5bc7967977ca5b1da7163acd91bf9ba3ac56037045d4e91ee2ff2712bb7 ;;
        *) finir "Ce lanceur est fait pour un Mac." ;;
    esac
    dire "Première fois : je vais chercher PHP (14 Mo). Une minute, avec Internet."
    BAC="$(mktemp -d)" || finir "Pas de place pour télécharger."
    curl -fL --progress-bar -o "$BAC/php.tgz" "$SOURCE/php-$VERSION-cli-$GENRE.tar.gz" || finir "Le téléchargement n'a pas abouti. Vérifiez la connexion à Internet, puis relancez ce fichier."
    VUE="$( (shasum -a 256 "$BAC/php.tgz" 2>/dev/null || sha256sum "$BAC/php.tgz") | cut -d' ' -f1)"
    [ "$VUE" = "$EMPREINTE" ] || finir "Le fichier reçu n'est pas celui attendu : je ne l'ouvre pas. Relancez ; si cela recommence, n'insistez pas."
    tar -xzf "$BAC/php.tgz" -C "$BAC" php && mv "$BAC/php" "$DONNEES/php-$VERSION" && chmod 700 "$DONNEES/php-$VERSION" || finir "PHP n'a pas pu être rangé."
    rm -rf "$BAC"
    PHP="$DONNEES/php-$VERSION"
    convient "$PHP" || finir "PHP est arrivé, mais ce Mac refuse de le lancer."
fi

"$PHP" "$RACINE/tools/classe/preparer.php" "$DONNEES" >/dev/null || finir "La base de la classe n'a pas pu être préparée."

# ── LE PORT : 80 s'il est libre, l'adresse est alors plus courte à taper ────
libre() { "$PHP" -r '$s = @stream_socket_server("tcp://0.0.0.0:" . $argv[1]); exit($s ? 0 : 1);' "$1" 2>/dev/null; }
PORT=""
for c in 80 8080 8090 8091; do if libre "$c"; then PORT=$c; break; fi; done
[ -n "$PORT" ] || finir "Aucun port libre : AtoutMath tourne peut-être déjà dans une autre fenêtre."

dire "AtoutMath tourne. L'adresse pour les tablettes s'affiche dans le navigateur."
dire "Laissez cette fenêtre ouverte. Pour tout arrêter, fermez-la."
printf '\n'
command -v open >/dev/null && ( sleep 1; open "http://localhost:$PORT/classe" ) &

# LE MAC NE S'ENDORT PAS pendant la séance ; et douze guichets pour trente tablettes qui demandent en même temps.
EVEIL=""; command -v caffeinate >/dev/null && EVEIL="caffeinate -i"
export ATOUTMATH_CONFIG="$DONNEES/config.php" ATOUTMATH_DONNEES="$DONNEES" PHP_CLI_SERVER_WORKERS=12
exec $EVEIL "$PHP" -d variables_order=EGPCS -d memory_limit=256M -d upload_max_filesize=64M -d post_max_size=70M -d display_errors=0 -S "0.0.0.0:$PORT" -t "$RACINE" "$RACINE/tools/classe/routeur.php" > "$DONNEES/journal.txt" 2>&1
