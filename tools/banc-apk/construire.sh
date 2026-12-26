#!/usr/bin/env bash
# FABRIQUER L'APK DU BANC D'ESSAI, sans Android Studio ni Gradle : les outils d'Android, l'un après l'autre.
#
#   ANDROID_HOME=<dossier avec build-tools/ et platforms/> tools/banc-apk/construire.sh <sortie.apk> [--essai]      (--essai : version qu'on peut inspecter, pour la sonde)
#
# LA CLÉ DE SIGNATURE EST AU DÉPÔT, ET C'EST VOULU. Android n'accepte une mise à jour que signée par la même clé ; la perdre obligerait Rémy à
# désinstaller, donc à perdre ses avis. Ce n'est pas un secret : elle n'ouvre rien, son mot de passe est « android », comme la clé d'essai
# d'Android Studio. Elle ne doit JAMAIS servir à publier sur un magasin d'applications.
set -euo pipefail
ICI=$(cd "$(dirname "$0")" && pwd); RACINE=$(cd "$ICI/../.." && pwd); SORTIE=$(realpath -m "${1:?où écrire l’APK ?}"); ESSAI=${2:-}
OUTILS=$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -1); PLATE=$(ls "$ANDROID_HOME"/platforms/*/android.jar | sort -V | tail -1); T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
VERSION=$(cat "$ICI/version.txt"); CODE=$(echo "$VERSION" | awk -F. '{ print $1 * 10000 + $2 * 100 + $3 }')
mkdir -p "$T"/{classes,dex,lisible,assets/vendor}; cp -r "$RACINE/banc" "$T/assets/banc"; rm -f "$T/assets/banc/hors-ligne.js"; mkdir -p "$T/assets/vendor/outfit"; cp "$RACINE"/vendor/outfit/{LICENSE,outfit.css,*.woff2} "$T/assets/vendor/outfit/"
"$OUTILS/aapt2" compile --dir "$ICI/res" -o "$T/res.zip"
"$OUTILS/aapt2" link -o "$T/nu.apk" -I "$PLATE" --manifest "$ICI/AndroidManifest.xml" -A "$T/assets" --java "$T/classes" --min-sdk-version 24 --target-sdk-version 34 --version-code "$CODE" --version-name "$VERSION" ${ESSAI:+--debug-mode} "$T/res.zip"
javac -nowarn -source 8 -target 8 -encoding UTF-8 -bootclasspath "$PLATE:$OUTILS/core-lambda-stubs.jar" -d "$T/classes" "$ICI"/src/fr/atoutmath/banc/*.java 2>&1 | grep -v -E "^(warning|Picked up|Note:|[0-9]+ warning)" || true
"$OUTILS/d8" --release --min-api 24 --lib "$PLATE" --output "$T/dex" $(find "$T/classes" -name '*.class') 2>&1 | grep -v "^Picked up" || true
(cd "$T/dex" && zip -q -X "$T/nu.apk" classes.dex); "$OUTILS/zipalign" -f -p 4 "$T/nu.apk" "$T/droit.apk"
"$OUTILS/apksigner" sign --ks "$ICI/cle-essai.keystore" --ks-pass pass:android --key-pass pass:android --ks-key-alias banc --out "$SORTIE" "$T/droit.apk" 2>&1 | grep -v "^Picked up" || true
"$OUTILS/apksigner" verify --min-sdk-version 24 "$SORTIE" 2>&1 | grep -v "^Picked up" || true; rm -f "$SORTIE.idsig"; ls -la "$SORTIE" | awk '{ print "fait :", $9, $5, "octets, version '"$VERSION"'" }'
