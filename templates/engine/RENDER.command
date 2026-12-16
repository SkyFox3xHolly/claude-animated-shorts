#!/bin/bash
# Moteur vidéo : rend la composition écrite dans A_RENDRE.txt, sur ce Mac (GPU, 2 onglets, priorité basse).
# Le résultat final est copié dans ~/Desktop/Videos TikTok/
cd "$(dirname "$0")"
COMP=$(tr -d ' \r\n' < A_RENDRE.txt)
FINAL="$HOME/Desktop/Videos TikTok"
echo "=== Moteur vidéo : $COMP ==="
export PATH="$PWD/.node/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null 2>&1; then
  echo "Node absent : téléchargement de Node 22 (dans ce dossier seulement)..."
  curl -fsSL https://nodejs.org/dist/v22.12.0/node-v22.12.0-darwin-arm64.tar.gz -o node.tgz && mkdir -p .node && tar -xzf node.tgz -C .node --strip-components 1 && rm node.tgz
fi
node -v || { echo "Node introuvable"; read -p "Entrée pour fermer"; exit 1; }
if [ ! -d node_modules ]; then npm install --no-audit --no-fund --legacy-peer-deps || { read -p "npm a échoué - Entrée pour fermer"; exit 1; }; fi
mkdir -p out "$FINAL"
START=$(date +%s)
nice -n 10 npx remotion render src/index.tsx "$COMP" "out/$COMP.mp4" \
  --codec h264 --crf 18 --concurrency 2 --gl angle --timeout 120000 --log info
RC=$?
if [ $RC -ne 0 ]; then
  echo "Rendu GPU en échec, nouvel essai en mode logiciel (plus lent)..."
  nice -n 10 npx remotion render src/index.tsx "$COMP" "out/$COMP.mp4" --codec h264 --crf 18 --concurrency 2 --gl swangle --timeout 240000
  RC=$?
fi
END=$(date +%s)
echo "$COMP : $(( (END-START)/60 )) min $(( (END-START)%60 )) s" | tee "out/duree_$COMP.txt"
if [ $RC -eq 0 ]; then cp "out/$COMP.mp4" "$FINAL/$COMP.mp4"; echo "TERMINÉ : $FINAL/$COMP.mp4"; fi
read -p "Entrée pour fermer"
