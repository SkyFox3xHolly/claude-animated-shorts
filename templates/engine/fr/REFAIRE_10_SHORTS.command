#!/bin/bash
# Refait les 10 shorts avec les nouveaux chapeaux : met les anciennes vidéos de côté (rien n'est supprimé), puis lance le rendu.
# On peut arrêter et relancer : seules les vidéos rendues avant la correction des chapeaux sont écartées.
cd "$(dirname "$0")/.."; F="$HOME/Desktop/Videos TikTok"; V="_to_delete/shorts_anciens_chapeaux"; mkdir -p "$V"
for C in EiffelFR RailsFR ViagerFR CesarFR MangetoutFR HublotsFR MarathonFR CochonFR PatatesFR FauxParisFR; do
  if [ -f "out/$C.mp4" ] && [ "out/$C.mp4" -ot src/fr/bridge/hats.ts ]; then mv "out/$C.mp4" "$V/"; [ -f "$F/FR - ${C%FR}.mp4" ] && mv "$F/FR - ${C%FR}.mp4" "$V/"; fi
done; exec bash fr/RENDER_10_SHORTS.command
