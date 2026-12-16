import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { Pen, bodyFront, bodySide } from "../bridge/toon";
import { NAPOLEON_SIDE, NAPOLEON, NAPOLEON_GUN, BERTHIER, GRENADIER, REDCOAT, TSAR, FARMER } from "./outfits";
import { rabbit, duck } from "./critters";
export const Lab: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("lab"));
  useEffect(() => {
    const g = ref.current!.getContext("2d")!;
    g.fillStyle = "#cfe3f2"; g.fillRect(0, 0, 1800, 1600);
    const cell = (i: number, f: (p: Pen) => void, w = 600, hgt = 1000, s = 0.6) => {
      g.save(); g.translate((i % 5) * 360, Math.floor(i / 5) * 620); g.scale(s, s); f(new Pen(g)); g.restore();
    };
    cell(0, (p) => bodyFront(p, NAPOLEON, { mode: "stand", expr: "stern", seed: 2 }));
    cell(1, (p) => bodyFront(p, NAPOLEON_GUN, { mode: "stand", expr: "grin", seed: 2, facing: 1, look: 0.4 }));
    cell(2, (p) => { try { bodySide(p, { ...NAPOLEON_SIDE, rifle: true }, { mode: "march", phase: 0.3, expr: "stern", stride: 0.7, blink: 0, light: -2.356, seed: 2 }); } catch (e) { console.error("SIDE1 " + (e as Error).message + (e as Error).stack); } try { bodySide(p, NAPOLEON_SIDE, { mode: "march", phase: 0.3, expr: "shock", stride: 1.2, stomp: 1.3, blink: 0, light: -2.356, seed: 2 }); } catch (e) { console.error("SIDE2 " + (e as Error).message); } });
    cell(3, (p) => bodyFront(p, BERTHIER, { mode: "stand", expr: "grin", seed: 4 }));
    cell(4, (p) => bodyFront(p, GRENADIER(1), { mode: "stand", expr: "laugh", seed: 5 }));
    cell(5, (p) => bodyFront(p, REDCOAT(0), { mode: "stand", expr: "stern", seed: 3 }));
    cell(6, (p) => bodyFront(p, TSAR, { mode: "stand", expr: "smile", seed: 6 }));
    cell(7, (p) => bodyFront(p, FARMER(0), { mode: "stand", expr: "grin", seed: 1 }));
    cell(8, (p) => { g.translate(0, 300); rabbit(p, { view: "front", hop: 0, fur: 0, mood: "cute" }); });
    cell(9, (p) => { g.translate(0, 300); rabbit(p, { view: "front", hop: 0.5, fur: 1, mood: "hungry" }); });
    g.save(); g.translate(0, 1240); g.scale(0.55, 0.55); rabbit(new Pen(g), { view: "side", hop: 0.3, fur: 2 }); g.restore();
    g.save(); g.translate(360, 1240); g.scale(0.55, 0.55); rabbit(new Pen(g), { view: "side", hop: 0, fur: 3, mood: "angry" }); g.restore();
    g.save(); g.translate(720, 1240); g.scale(0.55, 0.55); rabbit(new Pen(g), { view: "front", hop: 0.2, fur: 4, mood: "angry" }); g.restore();
    g.save(); g.translate(1080, 1240); g.scale(0.55, 0.55); duck(new Pen(g), 0.6, true); g.restore();
    g.save(); g.translate(1440, 1240); g.scale(0.55, 0.55); duck(new Pen(g), 0, false, 0, -2.1, true); g.restore();
    continueRender(h);
  }, [h]);
  return <AbsoluteFill><canvas ref={ref} width={1800} height={1600} style={{ width: 1080, height: 960 }} /></AbsoluteFill>;
};
