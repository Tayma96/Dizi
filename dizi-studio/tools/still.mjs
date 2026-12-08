// Kontrol kompozisyonundan tek kare: node tools/still.mjs <kompozisyon> <çıktı.png> [--kare=0] [--olcek=0.5] [--yeniden]
// (ElTest, UzuvTest, Kadro, Jestler ...; paket out/kare_bundle, kareler.mjs ile ortak)
import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition, openBrowser } from "@remotion/renderer";
const args = process.argv.slice(2);
const opt = Object.fromEntries(args.filter((a) => a.startsWith("--")).map((a) => a.slice(2).split("=")));
const [id, out] = args.filter((a) => !a.startsWith("--"));
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const cache = process.env.KARE_PAKET ? path.resolve(process.env.KARE_PAKET) : path.join(root, "out/kare_bundle");
const TAR = process.env.CHROME_BIN || "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
let serve = cache;
if ("yeniden" in opt || !fs.existsSync(path.join(cache, "index.html"))) {
  if (process.env.KARE_PAKET) {   // public kopyalanmaz, sembolik bağlanır (kareler.mjs ile aynı)
    const bos = path.join(root, "out/.bos_public"); fs.mkdirSync(bos, { recursive: true });
    serve = await bundle({ entryPoint: path.join(root, "src/index.ts"), outDir: cache, publicDir: bos });
    fs.rmSync(path.join(cache, "public"), { recursive: true, force: true }); fs.symlinkSync(path.join(root, "public"), path.join(cache, "public"));
  } else serve = await bundle({ entryPoint: path.join(root, "src/index.ts"), outDir: cache, publicDir: path.join(root, "public") });
}
const browser = await openBrowser("chrome", { browserExecutable: TAR, chromiumOptions: { gl: "swangle" } });
const ip = opt.props ? JSON.parse(args.find((a) => a.startsWith("--props=")).slice(8)) : {};
const comp = await selectComposition({ serveUrl: serve, id, inputProps: ip, puppeteerInstance: browser, browserExecutable: TAR });
await renderStill({ composition: comp, serveUrl: serve, output: path.resolve(out), frame: Number(opt.kare ?? 0), inputProps: ip, scale: Number(opt.olcek ?? 0.5), puppeteerInstance: browser, browserExecutable: TAR, chromiumOptions: { gl: "swangle" } });
await browser.close({ silent: true });
console.log("tamam", out);
