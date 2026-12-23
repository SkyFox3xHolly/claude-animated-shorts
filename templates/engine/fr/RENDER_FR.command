#!/bin/bash
# Rend les vidéos FRANÇAISES. Verrou : ne fait rien tant que fr/FEU_VERT.txt ne contient pas OUI sur la 1re ligne.
cd "$(dirname "$0")/.."
if [ "$(head -1 fr/FEU_VERT.txt 2>/dev/null | tr -d ' \r\n')" != "OUI" ]; then echo "RENDU BLOQUÉ : fr/FEU_VERT.txt ne dit pas OUI."; read -p "Entrée pour fermer"; exit 0; fi
export PATH="$PWD/.node/bin:$HOME/Desktop/Moteur-Video/.node/bin:$HOME/Desktop/claude-animated-yellowguy/.node/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"; FINAL="$HOME/Desktop/Videos TikTok"; mkdir -p out "$FINAL"
if ! command -v node >/dev/null 2>&1; then echo "Node absent : téléchargement (dans ce dossier seulement)..."; curl -fsSL https://nodejs.org/dist/v22.12.0/node-v22.12.0-darwin-arm64.tar.gz -o node.tgz && mkdir -p .node && tar -xzf node.tgz -C .node --strip-components 1 && rm node.tgz; fi
node -v || { echo "Node introuvable"; read -p "Entrée pour fermer"; exit 1; }
[ -d node_modules ] || npm install --no-audit --no-fund --legacy-peer-deps || { read -p "npm a échoué - Entrée pour fermer"; exit 1; }
for COMP in $(tail -n +2 fr/FEU_VERT.txt | tr -d '\r'); do TITRE="FR - ${COMP%FR}"; echo "=== $TITRE ==="
  if [ -f "out/$COMP.mp4" ] && [ "$REFAIRE" != "1" ]; then [ -f "$FINAL/$TITRE.mp4" ] || cp "out/$COMP.mp4" "$FINAL/$TITRE.mp4"; echo "déjà rendu : $FINAL/$TITRE.mp4"; continue; fi
  nice -n 10 npx remotion render src/fr/index.tsx "$COMP" "out/$COMP.mp4" --codec h264 --crf 18 --concurrency 2 --gl angle --timeout 120000 --log info || nice -n 10 npx remotion render src/fr/index.tsx "$COMP" "out/$COMP.mp4" --codec h264 --crf 18 --concurrency 2 --gl swangle --timeout 240000
  [ -f "out/$COMP.mp4" ] && cp "out/$COMP.mp4" "$FINAL/$TITRE.mp4" && echo "TERMINÉ : $FINAL/$TITRE.mp4"
done; read -p "Entrée pour fermer"
