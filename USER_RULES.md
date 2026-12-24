# USER_RULES — what the owner (Stanislas, @SkyFox3xHolly) wants, so any AI / any chat gets the same result

This file is the memory of every instruction and review given while building the video engines
(claude-animated-shorts, claude-animated-3d-docu, claude-animated-red-motion, claude-animated-no-larp, claude-animated-2d-dog-move).
**Read it before touching any engine.** It is identical in every repo. Newest decisions win; dated where it matters.
The owner writes in French; answers and deliverables are in French; the videos themselves follow the format's language rule.

---

## 1. Global rules (all formats)

| Rule | Detail |
|---|---|
| Money | **0 $ spent.** Only already-paid subscriptions: Claude Pro, ElevenLabs Creator (never go over the monthly credits; check `account_get_usage` before a paid batch). No paid APIs, no paid hosting. |
| Where to render | **On the owner's Mac (Apple M1, 8 GB), never on GitHub Actions** (old account was suspended for mass renders). No GitHub workflows. |
| Repos | **1 video type = 1 repo** (never mix). Private repos under SkyFox3xHolly. Push directly to `main` (no PRs to validate). |
| Desktop layout | Engine folder on the Desktop = repo name (`~/Desktop/claude-animated-red-motion`, `…-no-larp`, `…-3d-docu`, `…-shorts`, `…-2d-dog-move`). **All final MP4s → `~/Desktop/Videos TikTok/`.** Keep and reuse the engines. |
| Render flow | Claude prepares everything; the owner double-clicks `RENDER.command` (reads the composition id in `A_RENDRE.txt`). Output name = composition id. |
| QA | **Quality control BEFORE the render**: render QA stills in the cloud sandbox (`scripts/stills.mjs`, GL=swangle), build a contact sheet, look at it, fix, then ship. |
| Render time | Video length is the target (e.g. "1 min 20" = video length, not render time). Render time scales linearly but virality follows quality: up to ~10× longer render is OK if quality clearly goes up (no-larp v2 rendered in 20 s → plenty of headroom). Don't cook the Mac (concurrency 2). |
| Browser | Use the browser only when strictly necessary (it costs a lot of tokens): ElevenLabs downloads (navigate a tab to the `download_url` → file lands in `~/Downloads`, close the tab, `device_stage_files`). Chrome blocks repeated automatic downloads → bundle several files in one tar built with JS on the page. |
| Real people | **Claude never searches, picks or downloads photos of real people.** The owner drops them. Claude may download public-license images of things/places (Wikimedia Commons API from a commons tab, build a tar in JS, record licences in `credits.json`). |
| Music / SFX | **Never synthesize music or sound effects** (no generated pads, waves, wind, water noise — "it ruins the audio"). Use the music of the reference videos: extract the instrumental with `templates/scripts/mdx_separate.py` (UVR MDX-Net Inst HQ3 .onnx from GitHub releases, numpy STFT, no torch). Keep the bed **low** (the owner often adds a TikTok sound on top). If the bed accelerates, the picture must follow it (light pulses on its real hits, see no-larp `BeatGlow`). |
| Audio comfort | No harsh frequency peaks (3–6 kHz) or sudden screams that hurt earbuds = lost viewers. De-ess / cut 3.5–6 kHz on yelled parts. |
| Graphics | **No emoji / PC-icon / Discord-looking graphics.** Everything designed properly (cards, props, real banknotes, etc.). No ugly props (e.g. the vault was rejected). |
| Rhythm | Visible with the music muted, **but never zoom in/out on every beat** (headache). Use light: lit/shadow toggle, light sweeps, flicker, glow — used sparingly. **Each special effect only once per video**; title entrance effects must not repeat too much. |
| Thumbnail | First frame = a thumbnail frame, invisible during playback. |
| Language | French if the subject is French politics or the account is French, otherwise English. no-larp is now English. |
| Fact claims | Facts in scripts must be sourced (keep the source in the SCRIPT file). |
| Files Claude writes on the Mac | `rm` is not allowed in connected folders and `tar` can't overwrite: extract updates into `.updN/` then `cp -r .updN/. .`. A file not read in this chat can't be overwritten by commit → commit under a new name then `cp` with device_bash. |

## 2. Voices (ElevenLabs, eleven_v4, 1 take, `generations_count: 1`)

> **HARD LIMIT, owner 23 Dec 2026, 11:30 (wins over every other line, all formats): 1 VIDEO = 1 VOICE GENERATION + 1 SOUND GENERATION AT MOST.** Voices, tone and rhythm are already validated.
> - Voice: ONE call per video, `generations_count: 1`, the validated voice of this format, whole script in one take. No sample, no candidate, no second take, no second voice generated. A secondary character reuses lines already recorded, or the narrator tells it.
> - Sound: at most ONE new sound effect per video, `generations_count: 1`. Everything else comes from the `audio/` folders.
> - Do NOT ask the owner to approve the text: generate alone, directly. So reread the script carefully BEFORE the single call; afterwards fix problems by editing (cut, speed, silence), never by regenerating.
> - A new voice is tried only if the owner asks for it in his message.


- Word timings come with the result (`media.words`) → never pay for transcription.
- Leading tags `[…]` are not spoken; inline tags change delivery mid-take.
- Two-register videos = **two separate takes** (calm intro take + main take) placed on the timeline; same voice for both.
- Voices in use: no-larp **Mariana `e0M6Qv9xPZbhXjsTsy8J`** (EN, female, not too high); red-motion Titan `dtSEyYGNJqjrtBArPCVZ` (EN) / Anna B `nVPCtAFzgyMX3FZKNzH0` (FR calm); 3d-docu Luis; shorts/stickman Liam.
- Rejected: Alexis (too high, too mean), Jerry B. (male, "angry but soft, like talking to a wall"), plain calm voices for intense parts, any "top 5 … top 4" countdown narration, stretched/processed voices ("underwater").

## 3. Format: no-larp (repo claude-animated-no-larp) — state 16 Dec 2026

Reference account @sans.limites_1. Models = refs **03** (bullet in a circular tube) and **08** (axe on a target); ref 01 for the neon look (glossy floor, UI cards). Ref 06 ("20 hours") is NOT a model.

Structure (~30 s):
1. **Intro 3D metaphor (≈6 s)**, calm explanatory voice, **no music**. Décor = **grid studio like the refs** (floor AND walls gridded, `GridRoom`) — a plain blue floor was rejected. A realistic MPFB character acts (pours water…); every reveal lands exactly on its word (hole on "hole", level on "hours", empty bottom on "empty").
2. **Drop, early and unexpected**: tiny white beat → black kinetic cards (ref 08 style) "BUT YOU KNOW / WHAT ELSE STAYS / EMPTY?" → "**YOU!**" + the ref bed hits.
3. **Voice after the drop**: yells only around the drop (1–2 sentences), then **firm, serious, wake-up call — mean but not insulting** (no "lazy/useless/fucking" since v4). The firm part is sped up ×1.12 (atempo) for a motivation-edit pace, with no gap after the yell.
4. **Neon world**: black glossy reflective floor (`GlossFloor`), the **chunky goofy orange pictogram** (inflated stickman: big round head, bean torso, thick rounded limbs, mitten hands; fast moves) **acting every sentence** inside a set built for that sentence; glowing UI cards (screen time, calendar, months, TOMORROW card…); big 3D words slammed in the background (`Slam`, `maxW` so they never get cut); whip-blur cuts; DOF; cameras pushed back so the figure stays small; light pulses on the real hits of the bed (`BeatGlow`).
5. **Ending stays hard**: an order + "NOW." card + hard cut. **Never a happy/resolved ending** ("because you fixed the hole" was rejected).
- Captions: uppercase Montserrat 800/900, top-left, word by word, keywords orange; swear words never written; **no quoted speech** ("I'll start Monday" rejected).
- No characters walking through other props (the cage shot had people passing through it → removed).
- 4 reusable characters (`public/cast/*.glb`: hero, karim, theo, marc) posed in three.js by bone aiming; real MPFB cast (incl. a woman) can be rebuilt with `templates/blender/build_cast.py` through the 3d-docu RUNNER.

## 4. Format: red-motion geopolitics 2D (repo claude-animated-red-motion)

References @atlasfr.officiel and @t4ctix. Remotion 2D, red duotone, beat grid 145 BPM.
- ~**1 min 20** of video, story "edit" centred on one subject (not a ranking).
- Rhythm = light (lit/shadow toggle `BeatTone`, light sweeps, flicker) — no zoom pulses.
- **Personalities: `ShadeCut`** (16 Dec, v3 = validated direction): a **light switch flicked by hand** — HARD on/off (no smooth swell), steady and fairly fast (state flips on every beat ≈0.41 s), locked to the strong hits of the music: the bed's real beat grid has a phase (`BEAT_PHASE` in style.ts, measured with `scripts/beat_phase.py`; 0.195 s for bed.wav) — the old grid at phase 0 put every switch between the hits. Shadow: near-black shape, face unreadable, side rim only. Shots using it: `beat: false`. `BeatTone` uses the same real grid.
- **No cartoon/emoji props**: the nuclear umbrella was rejected → `Shield` (glass dome with glowing rim, meridians, scan line) over the map.
- Chart highlight colour white; banknotes must look like real banknotes; countries never full white; proof cards like headline screenshots.
- Music must be present in the final video (check its level; once the bed was −45 LUFS = inaudible).

## 4b. Format: 2d-dog-move (repo claude-animated-2d-dog-move) — state 16 Dec 2026

References @puphistory_real (15 most viewed) + @randomdailywikipedia (all). **No voice, no SFX: everything is driven by the music.**
- One track in all 25 refs: `public/music/bed.wav` (128.19 BPM). Visual grid = `0.33 + k·0.46805 s` (pictures land 1–2 frames before the kick, as in the refs). Drops at beats 10 / 90 / 122, break 64–90.
- Owner's request: "tout est basé sur la musique, les choses bougent de droite à gauche avec la musique, surtout le chien". Movements are **measured, not guessed** (references/measures.json): the hero hops on EVERY beat for the whole video. Hop height 4.7 % H, squash sy 0.80 / sx 1.08 on the beat, tilt ±3.7° + drift ±1.9 % W alternating left/right each hop, shadow + dust. Humans: small bob. No beat zoom.
- Story unit = 8 beats. Beige typewriter caption typed word by word on eighth notes; red tape slams on beat +4 (scale 1.35 → 1 in 4 frames, −2°). Title stamped one letter per eighth note on drop 1.
- Look = paper cut-out stickers (thick white outline + soft shadow), paper texture over everything, header tags `NAME · YEAR` / place-date, DOG FILE card, sepia polaroid, rays for heroic moments, "repost to spread his story ♥" at the end. Frame 0 = cover.
- Polaroids: Claude draws them as **sepia illustrations** (asked by the owner on 16 Dec). If the owner drops a real photo, use it instead.
- Stories: true animal heroes, facts from ≥2 reliable sources, logged in `templates/SCRIPT_<name>.md`. First video: **Sergeant Gander** (chosen by the owner over Togo and Judy).
- The owner asked for "énormément" of care on reproducing every detail of the style.
- **Gander rendered and VALIDATED (16 Dec): "incroyable, magnifique, quasiment parfait, masterclass"** → this is the model for the format.
- Only criticism: **not enough NEW décors along the story**. Several units reused the same dark night set with one soldier standing for a long time → hard to follow the story. Rule: **almost every 8-beat unit gets its own décor that shows what the caption says** (place, action, object). Never keep the same set + same character for more than 2 units. Night battle scenes must vary too: trench, beach at Lye Mun, close-up of the grenade, wounded group, smoke, etc.
- Render: first launch installs ~600 MB of dependencies (~10 min, once). Then ~6–9 min for 65 s. The sticker outline filter (feMorphology) is ~2/3 of the render time; it can be pre-rasterized to PNG per expression if faster renders are needed.

## 5. Format: 3D docu realistic (repo claude-animated-3d-docu)

Zack-D-Films style, Blender EEVEE on the Mac through `RUNNER.command` (jobs/*.job). MPFB2 + MakeHuman system assets installed. Script shapes: "… you see", "If …, most people would think …", "If …, you might …". Same SFX types and narrator tone as the refs. Voice Luis.

## 6. Format: stickman 3D "Mr Omi" (mromidev / RicksClips style, repo claude-animated-shorts)

Engine = `templates/engine/` (copy of `~/Desktop/claude-animated-shorts`): three.js inside Remotion, flat toon card characters (`bridge/toon.ts`) in a painted 3D world, ink pass, lens blur, grade. One folder per video in `src/videos/<name>/` (story, sets, stage, critters, outfits, anim, world, lights, <Name>.tsx). Rendered on the Mac with `RENDER.command` (GPU angle, 2 tabs).
- **LakeVanished** (22 Dec 2026, Lake Peigneur 1980, white captions, voice + SFX, no music): built, waiting for the owner's review.
- Videos done: NapoleonRabbits, GimliGlider, **EmuWar** (16 Dec, owner picked "La Grande Guerre des émeus" over the molasses flood and the 1518 dancing plague).
- Script formula: absurd true fact hook -> "**You see,**" right after the hook (essential) -> escalation -> "Wait, ...?" -> everyday analogy -> mechanism -> payoff -> callback twist. ~69 s. Facts sourced in `templates/SCRIPT_<name>.md`.
- Voice: ElevenLabs **Liam `TX3LPaxmHKxFdv7VOQHJ`**, eleven_v4, one calm storytelling take, alive but never shouted. Pauses tightened (max 0.22 s) then `atempo=1.1`. No stretched/"underwater" processing.
- Word timings without paid transcription: `audio/<name>/align.py` aligns the known script to the speech chunks (DP + syllables) -> `words.json`; story times are voice seconds, `fr(s) = s*30/1.1`.
- Sound: ElevenLabs SFX for this format (ambience per place + spot effects on their words + a whoosh on place changes), no music, ducked under the voice, loudnorm −14 LUFS. (The "never synthesize SFX" rule targets home-made numpy noises; ElevenLabs SFX were validated for Napoleon.)
- Text only ON objects of the set, in English (boards, crates, signs, plaques); no overlays, no emoji. Recognisable historical details (Napoleon's bicorne; Australian slouch hat with turned-up brim + Rising Sun badge added to `toon.ts` as `hat: "slouch"`, farmers `hat: "akubra"`). Animals drawn with care in the same style (rabbits, ducks, emus, chickens in `critters.ts`).
- Real intro, dynamic characters, don't reuse the same static shot; ~8 min render OK if quality is much better.
- QA before the Mac render: `CHROME=<headless shell> GL=swangle node scripts/stills.mjs <Comp> qa/x_ <frames> 0.5`, contact sheets, fix framing. Vertical 9:16 is narrow (horizontal half-angle ≈ 11-17°): check every subject is in frame; billboard cards are unreadable from straight above (use oblique high angles); keep props from blocking the lens.

- Owner review of EmuWar v1 (2026-12): "some shots badly made / badly centred, hat and animals buggy; even fixed, something is missing to make it THE video". Rules that came out of it:
  - NEVER just list facts ("they did this, this, this"). Build a thread: an open loop in the hook (a mystery or promise), a recurring character planted in many shots before it is named, a reveal, and a payoff at the end (funny / wink). Viewers can guess what comes next, so the question must make them want to finish.
  - Cinematic look without extra render cost: grade per video in `<video>/lights.ts` (teal shadows / warm highlights split tone, S-curve, mids sat ~1.15-1.25, vignette ~0.25), golden-hour low backlit sun for key scenes, dust motes in the light, DOF on close-ups. Avoid flat noon light everywhere.
  - Animals: soft drooping feather tufts, thick legs (42/30), real feet; no spiky "sea urchin" outlines, no knee-bent spider poses in close-up (use the front view).
  - 9:16 is narrow (half horizontal FOV ~13 deg at fov 46): for chases, film along the motion axis (camera ahead, looking back) or with a telephoto, never side-on with the subject far off-axis. Check every shot on mid-shot stills before deploying.

- **Hats and hair (owner validated, 24 Dec 2026: "beaucoup beaucoup mieux", use for ALL next videos, EN and FR).** `bridge/hats.ts` draws every `hat:` value with a real front, side and back view, fitted to the head outline, hair showing underneath; `toon.ts` calls it by itself, so just set `hat: "..."`. Available: hair, cap, flatcap, bowler, tophat, akubra, slouch, helmet (firefighter), roman, shako, shako_tall, kepi, bonnet, bicorne, bearskin; studio extras (`X.*`): crown, wig, tricorne, naval, pilot, bandana, laurel, bun, conical, ushanka. A NEW hat goes in `hats.ts` with the 3 views. Never: a hat narrower than the head, brows drawn over it, a bald skull under it, the front drawing reused in profile. Check it on a front + profile close-up before the contact sheet.

## 7. Technical gotchas learned (save hours)

- three.js inside Remotion: anything loaded async inside the canvas (GLB, fonts) must `advance()` the R3F frame before `continueRender`; load fonts once in `index.tsx` before any canvas text.
- GLTFLoader sanitizes bone names (`wrist.R` → `wristR`).
- GLSL `pow()` of a negative number → NaN → big black blocks through bloom. Clamp.
- Vertical 9:16 with fov 38° → horizontal half-angle ≈ 11°: subjects/words get cut easily; check framing on stills.
- Cloud sandbox can't reach huggingface or elevenlabsusercontent (downloads go through the Mac browser); GitHub is reachable (models from GitHub releases OK).
- `pip install --break-system-packages bpy==5.3.1` gives Blender in the cloud for file conversion (not MPFB).

## 8. Owner review 21 Dec 2026 (latest — wins over older lines)
- **No music in the final file** for wizard, red-motion, no-larp and 2d-dog-move (this video and all next ones): the owner adds the music in TikTok. Keep voice (+ SFX where the format has them). The visuals stay cut on the bed's beat grid. Already-rendered videos: replace the audio track with a music-free mix (`ffmpeg -i video.mp4 -i mix_novoice.wav -map 0:v -map 1:a -c:v copy -c:a aac`), no re-render. Dog (no voice) and **wizard (the blublu voice is in the TikTok sound itself)**: silent audio track — still cut on the beat of the original track.
- Red-motion TaiwanShield: background talking heard = residue of the extracted ref bed → another reason for no music. Black flashes that last 2–3 s hide the picture: keep any black/blink ≤ 0.3 s.
- Shorts (stickman): add **white captions like the refs** (measure size, words per line, position, colour on the ref frames). MolassesFlood: a scene near the start plays twice → fix.
- Dog: vary the dog model (body, coat, ears, markings) from one video to the next.
- No-larp: intro voice must be **normal speaking volume** (SeedNeverGrows' calm take was too quiet / whispered). Ending "NOW." needs a real design (not plain white text on black).
