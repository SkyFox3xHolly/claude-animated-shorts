# Shorts français : PRÊTS, RENDU BLOQUÉ (23 déc. 2026)
2 vidéos : JocondeFR (54 s), DanseFR (60 s).
- Débloquer (seulement quand le propriétaire le dit) : dans `fr/FEU_VERT.txt`, 1re ligne `OUI` au lieu de `NON`, garder dessous les vidéos voulues, puis double-clic sur `fr/RENDER_FR.command`.
- Tout est séparé : `src/fr/` (copie du moteur + `engine/` commun), `public/fr/`, `audio/fr_outils/`. Ne rien brancher dans `src/index.tsx` ni `A_RENDRE.txt`.
- Nouvelle vidéo FR : copier `src/fr/danse/` (sets.ts = décors, index.tsx = plans + acteurs), voix alignée par `audio/fr_outils/voix.py`, son par `mix.py`.
- Contrôle : `python3 scripts/planches_fr.py <Vidéo> <dossier> [plans | nom@seconde]`.

## Audio absent du dépôt
Ce dépôt est public : les voix et bruitages (`public/fr/*.wav`, `audio/*/src/*.mp3`) restent sur le Mac du propriétaire. Sans eux, le rendu est muet ou échoue.
