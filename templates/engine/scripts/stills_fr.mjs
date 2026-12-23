// usage: node scripts/stills.mjs <Comp> <outPrefix> <f,f,...> [scale]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [comp, prefix, frames, scale = "0.5"] = process.argv.slice(2);
const browserExecutable = process.env.CHROME || "/usr/bin/google-chrome";
const chromiumOptions = { gl: process.env.GL || "swangle" };
const t0 = Date.now();
const serveUrl = await bundle({ entryPoint: path.resolve("src/fr/index.tsx"), publicDir: path.resolve("public") });
const sc = Number(scale);
const inputProps = { post: { dpr: sc }, mute: true };
const composition = await selectComposition({ serveUrl, id: comp, browserExecutable, chromiumOptions, inputProps });
console.log("bundle", ((Date.now() - t0) / 1000).toFixed(1) + "s");
for (const f of frames.split(",").map(Number)) {
  const t1 = Date.now();
  await renderStill({ composition, serveUrl, frame: f, output: `${prefix}${f}.jpg`, imageFormat: "jpeg", jpegQuality: 88, scale: sc, inputProps,
    browserExecutable, chromiumOptions, timeoutInMilliseconds: 240000,
    onBrowserLog: (l) => { if (l.type === "error") console.log("[err]", l.text.slice(0, 200)); } });
  console.log("still", f, ((Date.now() - t1) / 1000).toFixed(1) + "s");
}
