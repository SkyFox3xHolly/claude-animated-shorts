# Moteur « studio » (24 déc. 2026) : écrire un short FR en un seul fichier
- `make({words, audio, sets, cuts})` : un plan = un morceau exact du texte (`t`), un lieu (`p`), une lumière (`l` : day, golden, room, night...), une caméra (`c` : [position, cible, fov] début puis fin), une action `a: (d) => {}` calée sur les mots (`d.on("mot")`, `d.ramp`, `d.pop`, `d.burst`, `d.puff`).
- `draw.ts` = accessoires et objets 2D ; `props.ts` = décors 3D ; `cast.ts` = Tom (casquette rouge, représente le spectateur, revient dans les shorts).
- Contrôles : `python3 scripts/plans10.py XxxFR` (texte et mots-repères), puis `node scripts/planches10.mjs XxxFR` (planche d'images).
- Son : `audio/fr_outils/voix10.py` (alignement) puis `mix10.py` (voix + bruitages, -14 LUFS). Bruitages récents : `audio/sfx10`.
- Cadre : visages au-dessus de 58 % de la hauteur (sous-titres à 71 %), personnages à |x| <= 1 à 6 m.
- Voix prêtes, sans vidéo : `audio/soda_fr`, `audio/rats_fr`.
- Entrée Remotion : `src/fr/index10.tsx` ; rendu : `fr/RENDER_10_SHORTS.command`.
- Chapeaux et cheveux : `../bridge/hats.ts` (vues face, profil, dos ; épousent la tête). `hat:` = hair, cap, flatcap, bowler, tophat, akubra, helmet (pompier), roman, shako, shako_tall, kepi, bonnet, bicorne, slouch, bearskin. Une coiffe `X.crown`, `X.tricorne()`, `X.naval`, `X.laurel` se pose sur `hat: "hair"` (sinon personnage chauve).
