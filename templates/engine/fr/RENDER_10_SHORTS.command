#!/bin/bash
# Rend les 10 animated shorts en français (double-clic). Une vidéo déjà rendue est sautée : on peut arrêter et relancer.
cd "$(dirname "$0")/.."
export PATH="$PWD/.node/bin:$HOME/Desktop/Moteur-Video/.node/bin:$HOME/Desktop/claude-animated-yellowguy/.node/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"; FINAL="$HOME/Desktop/Videos TikTok"; mkdir -p out "$FINAL"
if ! command -v node >/dev/null 2>&1; then echo "Node absent : téléchargement (dans ce dossier seulement)..."; curl -fsSL https://nodejs.org/dist/v22.12.0/node-v22.12.0-darwin-arm64.tar.gz -o node.tgz && mkdir -p .node && tar -xzf node.tgz -C .node --strip-components 1 && rm node.tgz; fi
node -v || { echo "Node introuvable"; read -p "Entrée pour fermer"; exit 1; }
[ -d node_modules ] || npm install --no-audit --no-fund --legacy-peer-deps || { read -p "npm a échoué - Entrée pour fermer"; exit 1; }
rendre() { nice -n 10 npx remotion render src/fr/index10.tsx "$1" "out/$1.part.mp4" --codec h264 --crf 18 --concurrency 2 --gl "$2" --timeout "$3" --log info && mv -f "out/$1.part.mp4" "out/$1.mp4"; }
N=0; RATE=""
for COMP in ${1:-EiffelFR RailsFR ViagerFR CesarFR MangetoutFR HublotsFR MarathonFR CochonFR PatatesFR FauxParisFR}; do N=$((N+1)); TITRE="FR - ${COMP%FR}"; echo "=== $N : $TITRE ==="
  if [ -f "out/$COMP.mp4" ] && [ "$REFAIRE" != "1" ]; then [ -f "$FINAL/$TITRE.mp4" ] || cp "out/$COMP.mp4" "$FINAL/$TITRE.mp4"; echo "déjà rendu : $FINAL/$TITRE.mp4"; continue; fi
  if rendre "$COMP" angle 120000 || rendre "$COMP" swangle 240000; then cp "out/$COMP.mp4" "$FINAL/$TITRE.mp4" && echo "TERMINÉ : $FINAL/$TITRE.mp4"; else RATE="$RATE $COMP"; echo "ÉCHEC : $COMP"; fi
done; [ -z "$RATE" ] && echo "TOUT EST RENDU dans $FINAL" || echo "À REFAIRE (relance ce fichier) :$RATE"; read -p "Entrée pour fermer"
