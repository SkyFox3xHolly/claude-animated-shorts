// Remotion + EffectComposer : au premier « advance » de ThreeCanvas, le composer n'est pas encore branché et
// l'image capturée reste vide. Ce composant garde la capture en attente, relance le rendu deux fois, puis libère.
import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { continueRender, delayRender, useCurrentFrame } from "remotion";

export const PostKick: React.FC = () => {
  const { advance } = useThree();
  const frame = useCurrentFrame();
  useEffect(() => {
    const h = delayRender("post kick");
    let n = 0;
    const tick = () => {
      advance(performance.now());
      if (++n < 2) requestAnimationFrame(tick);
      else continueRender(h);
    };
    requestAnimationFrame(tick);
  }, [frame, advance]);
  return null;
};
