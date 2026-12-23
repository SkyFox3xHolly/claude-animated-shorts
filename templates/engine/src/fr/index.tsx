// Entrée SÉPARÉE des shorts français : n'importe rien de src/index.tsx ni de src/videos.
import React from "react"; import { Composition, registerRoot } from "remotion"; import { JocondeFR, JOCONDE } from "./joconde"; import { DanseFR, DANSE } from "./danse";
registerRoot(() => <><Composition id="JocondeFR" component={JocondeFR} durationInFrames={JOCONDE.TOTAL} fps={30} width={1080} height={1920} /><Composition id="DanseFR" component={DanseFR} durationInFrames={DANSE.TOTAL} fps={30} width={1080} height={1920} /></>);
