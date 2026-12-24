# FAST.md — claude-animated-shorts (3D stickman / toon story shorts)
> **Langue : EN ou FR au choix du propriétaire à chaque vidéo → lire `VOIX.md` avant l'étape voix** (il l'emporte sur les ID et la langue écrits plus bas).

Read this + USER_RULES.md, then go. SKILL.md only if something here is unclear.

## Budget rules (owner, 21 Dec 2026): the token budget is the constraint
- **One fresh conversation per video.** Never chain several videos in one chat (context grows → every action costs more).
- Read **only** this file + USER_RULES.md at the start. Open an engine file only to copy/adapt a precise asset (use `grep -n` + partial reads, never whole big files).
- **Max 2 QA rounds**: 1 full contact sheet (~20 stills, scale 0.35) → one batch of fixes → 1 check of the fixed frames only. Accept tiny defects.
- **Silence until ready**: no progress messages. One final message when the video is deployed + `A_RENDRE.txt` set + pushed.
- No subagents. ElevenLabs: 1 take (`generations_count` 1); write the script to the target length *before* generating (count ~2.6 words/s, before speed-up).

## Reuse rule (owner, 21 Dec 2026)
- Build each video from **½–¾ existing assets** (engines, sets, props, characters, poses, card styles) **+ ¼–½ new assets**.
- Mix sources: take one asset from here, one from there — **never copy one previous video wholesale**.
- Disguise what is reused for anything important (above all in 2D): new colours/palette, new labels, different scale/angle/framing, new composition, so it is **not recognisable** as coming from an older video.
- Do **not** reuse the same assets in a loop: rotate (check the "used in" notes below and add the new video to them).
- **Never pick the topic because it fits old assets.** Pick the best topic first, then see what can be reused.

## Process (stickman story, ~60–75 s, EN)
> **21 Dec 2026 (USER_RULES §8 wins over anything below):** **white captions are required** (like the refs: measure size, words per line, position on the ref frames in references/, word timing from words.json). Audio = voice + ElevenLabs SFX only, no music.

1. Topic + facts (2–4 web sources) → `templates/SCRIPT_<name>.md` (voice text, thread, sources).
2. Voice Liam `TX3LPaxmHKxFdv7VOQHJ` (eleven_v4). Download via Claude in Chrome (navigate to download_url) → `device_stage_files` from ~/Downloads.
3. ElevenLabs SFX (one per place / spot effect), never numpy audio.
4. `audio/<name>/align.py` (DP alignment script ↔ speech, pattern in templates/audio/molasses) → words.json; `mix.py` (atempo 1.1, HPF, −3 dB @4.5 kHz, SFX at voice s/1.1, ducking, loudnorm −14) → `public/<name>/mix.wav`.
5. `src/videos/<name>/`: copy `world.ts` + `<Video>.tsx` skeleton from the closest video, write `story.ts` (shots), `sets.ts`, `stage.ts` (cast, `ST(x,z,y)` — order x,z,y!), `outfits.ts`, `lights.ts`, `anim.ts`. Register in `src/index.tsx`.
6. Stills: `CHROME=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell GL=swangle node scripts/stills.mjs <Comp> /tmp/x/s <frames> 0.35` → PIL contact sheet.
7. Deploy: tgz → `device_commit_files` into ~/Desktop/claude-animated-shorts → `mkdir .updX && tar xzf … -C .updX && cp -r .updX/. .` → `echo <Comp> > A_RENDRE.txt` → `chmod 755 RENDER.command`. No `rm` on the Mac. Push templates to the repo.

## Asset catalog (src/videos/*, shared toon in bridge/)
- **bridge/toon.ts** (shared character): hats shako, shako_tall, cap, hair, bonnet, tophat, bowler, flatcap, helmet; props icecream, shako, bucket, jar; tools ["hammer"|"brush"|"gavel"|"stick", k]; builds kid/stout. Also grade.ts (GRADE_DAY/GOLDEN), ink.ts (outline), lensblur.ts, paint.ts.
- **bridge/hats.ts** (24 Dec 2026, owner validated): all hats and hair, front / side / back. Used automatically by `toon.ts`. See USER_RULES section 6.
- **src/fr/studio** (24 Dec 2026): short engine where one video = one file (cuts keyed on the words of the voice), 2D objects (`draw.ts`), 3D sets (`props.ts`), Tom (`cast.ts`). Read `src/fr/studio/LIRE_AVANT.md`. Used in: Eiffel, Viager, Cesar, Marathon, Mangetout, Cochon, Patates, FauxParis, Rails, Hublots (all FR). Rotate these sets and disguise them (reuse rule).
- **emu** (Emu War): emu + chicken critters, farm, army truck/guns. Used in: EmuWar.
- **nap** (Napoleon rabbits): rabbit, duck, breadBag critters, FUR, palace/park sets, Lab.tsx. Used in: NapoleonRabbits.
- **gimli** (Gimli Glider): plane (makePlane/posePlane), cockpit, cloud sea, ~20 fx icons (fxGauge, fxAlarm, fxSmoke, fxSparks, fxThought, fxFlag…), kidOnBike, skiers. Used in: GimliGlider.
- **mincemeat** (Op. Mincemeat): map texture, office/beach/submarine sets, fx (IdCard, Ticket, Love, Bill, Arrow, Crab, Foam…). Used in: Mincemeat.
- **molasses** (Boston 1919): street + houses, shop, elevated railway + train, firehouse, wagon, tank with hinged panels, brown wave heightfield, kitchen, court (placard, gavel, blueprint). Used in: MolassesFlood.
- **peigneur** (Lake Peigneur 1980): polar whirlpool heightfield + spiral foam texture (`lakeAt`, `waterY`, `ride`), quiet lake, drained strata crater, canal + waterfall, 45 m drilling rig (`makeRig`), pier, 5 numbered barges, tug, rowing boat + rod, oaks with moss, depth sign, headframe, painted ground cutaway, salt gallery (lamps, pillars, mud stream, water column), mine cage, coffee + sugar cube, pizza + 14-inch hole, underwater bottom, fish card. Lights: storm, mine, deep. Used in: LakeVanished.

## Gotchas already paid for
- `ST(x,z,y)` argument order → people underground/floating if swapped.
- Cameras end up inside houses/railways: check every shot on the sheet.
- Liquids: plain Phong colour (twoTone reads wrong), smooth profiles (no cliffs), check sign of distances.
- Faceted spheres → `mergeVertices`.
- Characters at frame edge get cut: frame with margin.
- ElevenLabs download in one go: `creative_execute_sandbox` concatenates voice + SFX into one mp3, open its preview_url in Chrome, fetch -> blob -> `a[download]`, stage from ~/Downloads, cut by the printed durations.
- Whirlpool riders: add extra spin (`- 2.6*u`), never multiply `t` by a changing factor (they jump round several times).
- `waterNear()` is transparent marks (black on its own): use `lakeTex()` from peigneur/sets.ts for opaque water.
