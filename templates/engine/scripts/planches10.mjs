// node scripts/planches10.mjs <Comp> [n° de plan,...|image f123] : contrôle qualité, une planche par vidéo
import { bundle } from "@remotion/bundler"; import { renderStill, selectComposition, openBrowser } from "@remotion/renderer"; import path from "node:path"; import fs from "node:fs"; import { execFileSync } from "node:child_process";
const [comp, sel = "", scale = "0.3"] = process.argv.slice(2), sc = +scale, chromiumOptions = { gl: process.env.GL || "swangle" }, browserExecutable = process.env.CHROME || null; fs.mkdirSync("qa", { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/fr/index10.tsx"), publicDir: path.resolve(process.env.PUB || "public") }), inputProps = { post: { dpr: sc }, mute: true }, browser = await openBrowser("chrome", { browserExecutable, chromiumOptions });
const composition = await selectComposition({ serveUrl, id: comp, inputProps, puppeteerInstance: browser, browserExecutable, chromiumOptions });
const cuts = JSON.parse(fs.readFileSync(`qa/${comp}.json`, "utf8")); let F = []; if (sel) for (const x of sel.split(",")) { if (x[0] === "f") F.push([+x.slice(1), x]); else { const [n, u] = x.split("@"), c = cuts[+n - 1]; F.push([Math.round(c[0] + (c[1] - c[0]) * (u ? +u : 0.8)), x]); } } else cuts.forEach((c, i) => F.push([Math.round(c[0] + (c[1] - c[0]) * 0.8), String(i + 1)]));
const out = []; const work = async (list) => { for (const [f, n] of list) { const o = `qa/${comp}_${f}.jpg`; try { await renderStill({ composition, serveUrl, frame: f, output: o, imageFormat: "jpeg", jpegQuality: 88, scale: sc, inputProps, puppeteerInstance: browser, chromiumOptions, timeoutInMilliseconds: 240000, overwrite: true, onBrowserLog: (l) => { if (l.type === "error") console.log("[err]", n, l.text.slice(0, 300)); } }); out.push([f, n, o]); } catch (e) { console.log("ECHEC", n, String(e.message).slice(0, 400)); } } };
await work(F); await browser.close({ silent: true }); out.sort((a, b) => a[0] - b[0]); fs.writeFileSync("qa/list.json", JSON.stringify(out)); execFileSync("python3", ["-c", `
import json
from PIL import Image,ImageDraw
L=json.load(open("qa/list.json")); n=len(L); c=min(8,n); r=-(-n//c); im=Image.new("RGB",(c*244,r*448),"white"); d=ImageDraw.Draw(im)
for j,(f,k,o) in enumerate(L):
    im.paste(Image.open(o).convert("RGB").resize((240,427)),(j%c*244,j//c*448+18)); d.text((j%c*244+4,j//c*448+3),k,fill="black")
im.save("qa/P_${comp}${sel ? "_r" : ""}.jpg",quality=86)`]); console.log(comp, out.length, "images");
