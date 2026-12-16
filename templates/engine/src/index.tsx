import React from "react";
import { Composition, registerRoot } from "remotion";
import { GimliGlider, GIMLI_FRAMES } from "./videos/gimli/Gimli";
import { NapoleonRabbits, NAP_FRAMES } from "./videos/nap/Nap";
import { EmuWar, EMU_FRAMES } from "./videos/emu/Emu";
import { Lab } from "./videos/nap/Lab";
const Root: React.FC = () => (<>
  <Composition id="EmuWar" component={EmuWar} durationInFrames={EMU_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="GimliGlider" component={GimliGlider} durationInFrames={GIMLI_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="NapoleonRabbits" component={NapoleonRabbits} durationInFrames={NAP_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Lab" component={Lab} durationInFrames={1} fps={30} width={1080} height={960} />
</>);
registerRoot(Root);
