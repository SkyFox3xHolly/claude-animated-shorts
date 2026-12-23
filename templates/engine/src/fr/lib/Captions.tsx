// Burned-in word captions like the reference channel (measured on references/frames, 21 Dec 2026):
// white heavy sans (Montserrat 800), lowercase, thin black outline + small drop shadow, centred,
// baseline at ~71.5 % of the height (y ~1375 / 1920), cap height ~52 px, 1 word (2-3 when short), hard swaps.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";

export type Word = { w: string; s: number; e: number };
export type Cue = { text: string; a: number; b: number };

const FONT = "CapFont";
let fontReady: Promise<void> | null = null;
const loadCapFont = () => (fontReady ??= new FontFace(FONT, `url(${staticFile("fonts/montserrat-latin-800-normal.woff2")})`, { weight: "800" })
  .load().then((ff) => { document.fonts.add(ff); }));

const clean = (w: string, first: boolean) => {
  const t = w.replace(/[.,!?;:"“”()…]+/g, "").replace(/’/g, "'");
  // keep proper nouns (capitalised mid-sentence) and numbers; everything else lowercase like the refs
  return !first && /^[A-Z][a-z]/.test(t) ? t : t.toLowerCase();
};

/** words (voice seconds) -> cues (frames). toFrame converts voice seconds to frames (e.g. fr from story.ts). */
export const buildCues = (words: Word[], toFrame: (s: number) => number, opts: { maxChars?: number; hold?: number } = {}): Cue[] => {
  const maxChars = opts.maxChars ?? 9, hold = opts.hold ?? 0.45;
  const cues: Cue[] = [];
  let sentenceStart = true;
  for (let i = 0; i < words.length; i++) {
    let text = clean(words[i].w, sentenceStart);
    let end = words[i].e, endsSentence = /[.!?]["”]?$/.test(words[i].w), j = i;
    // merge short words (a, of, it, the...) with the next one when the pair stays short and nothing breaks between them
    while (j + 1 < words.length && !/[.,!?;:…]$/.test(words[j].w)) {
      const nxt = clean(words[j + 1].w, false);
      if (text.length + 1 + nxt.length > maxChars || (words[j].w.length > 3 && nxt.length > 3) || words[j + 1].s - words[j].e > 0.15) break;
      text += " " + nxt; j++; end = words[j].e; endsSentence = /[.!?]["”]?$/.test(words[j].w);
    }
    const a = toFrame(words[i].s);
    const nextS = j + 1 < words.length ? words[j + 1].s : Infinity;
    const b = toFrame(Math.min(nextS, end + hold));
    cues.push({ text, a, b: Math.max(b, a + 3) });
    sentenceStart = endsSentence;
    i = j;
  }
  return cues;
};

export const Captions: React.FC<{ cues: Cue[] }> = ({ cues }) => {
  const f = useCurrentFrame();
  const [handle] = useState(() => delayRender("caption font"));
  useEffect(() => { loadCapFont().then(() => continueRender(handle), () => continueRender(handle)); }, [handle]);
  const c = cues.find((x) => f >= x.a && f < x.b);
  if (!c) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 40, right: 40, top: 1375 - 80 * 0.95, textAlign: "center", fontFamily: `${FONT}, Arial Black, sans-serif`,
        fontWeight: 800, fontSize: 80, lineHeight: 1, color: "#ffffff", letterSpacing: -0.5, whiteSpace: "nowrap",
        WebkitTextStroke: "11px #000000", paintOrder: "stroke fill", textShadow: "3px 4px 0 rgba(0,0,0,0.55)" }}>{c.text}</div>
    </AbsoluteFill>
  );
};
