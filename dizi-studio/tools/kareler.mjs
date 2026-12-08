// Bir bölümden (GKK-B1) çok sayıda kareyi TEK paketle alır ve şerit (tile) yapar.
// Kullanım: node tools/kareler.mjs <episodeId> <part> <çıktı.png> <sn1> <sn2> ... [--olcek=0.3] [--sutun=8]
// Ya da B7Kare için: node tools/kareler.mjs --b7 <props.json listesi> ...
// UZUV DENETİMİ: node tools/kareler.mjs <episodeId> <part> - --denetim [--aralik=bas-son/adim]  (görüntü çıkmaz; lastik kol,
//   hedefe yetişmeyen el gibi sorunları saniye saniye listeler. Saniyeler verilmezse tüm bölüm 0,25 sn arayla taranır.)
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition, openBrowser } from "@remotion/renderer";
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const TAR = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const args = process.argv.slice(2);
const opt = Object.fromEntries(args.filter((a) => a.startsWith("--")).map((a) => a.slice(2).split("=")));
const pos = args.filter((a) => !a.startsWith("--"));
const [ep, part, out, ...secs] = pos;
const olcek = Number(opt.olcek ?? 0.3);
const sutun = Number(opt.sutun ?? 8);
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
// KARE_PAKET=<dizin>: ayrı paket; public KOPYALANMAZ, sembolik bağlanır (disk dolu iken ~230 MB kazanç). Yoksa eski davranış.
const cache = process.env.KARE_PAKET ? path.resolve(process.env.KARE_PAKET) : path.join(root, "out/kare_bundle");
const hafif = !!process.env.KARE_PAKET;
let serve;
if ("yeniden" in opt || !fs.existsSync(path.join(cache, "index.html"))) {
  if (hafif) {
    const bos = path.join(root, "out/.bos_public"); fs.mkdirSync(bos, { recursive: true });
    serve = await bundle({ entryPoint: path.join(root, "src/index.ts"), outDir: cache, publicDir: bos });
    fs.rmSync(path.join(cache, "public"), { recursive: true, force: true }); fs.symlinkSync(path.join(root, "public"), path.join(cache, "public"));
  } else serve = await bundle({ entryPoint: path.join(root, "src/index.ts"), outDir: cache, publicDir: path.join(root, "public") });
} else {
  serve = cache;
  if (!hafif) execSync(`cp -ru ${path.join(root, "public")}/. ${path.join(cache, "public")}/`);
}
const browser = await openBrowser("chrome", { browserExecutable: TAR, chromiumOptions: { gl: "swangle" } });
const denetim = "denetim" in opt;
const inputProps = { episodeId: ep, part: Number(part), ...(denetim ? { uzuvDenetim: true } : {}) };
const comp = await selectComposition({ serveUrl: serve, id: "GKK-B1", inputProps, puppeteerInstance: browser, browserExecutable: TAR });
if (denetim) {
  let liste = secs.map(Number);
  if (!liste.length) {
    const [a, b, d] = String(opt.aralik ?? `0-${(comp.durationInFrames - 1) / comp.fps}/0.25`).split(/[-/]/).map(Number);
    for (let t = a; t <= b + 1e-6; t += d) liste.push(Math.round(t * 100) / 100);
  }
  const bulgular = new Map();
  const tmpD = fs.mkdtempSync(path.join(root, "out/kd_"));
  for (const s of liste) {
    const frame = Math.min(comp.durationInFrames - 1, Math.round(s * comp.fps));
    await renderStill({ composition: comp, serveUrl: serve, output: path.join(tmpD, "k.png"), frame, inputProps, scale: 0.05, puppeteerInstance: browser, browserExecutable: TAR,
      onBrowserLog: (l) => { const m = String(l.text).match(/\[UZUV\] (\S+) t=\S+ (\S+) (.*)/); if (m) { const k = `${m[1]} ${m[2]}: ${m[3].replace(/=[\d.]+/g, "")}`; if (!bulgular.has(k)) bulgular.set(k, []); bulgular.get(k).push(`${s}sn ${m[3]}`); } } });
  }
  fs.rmSync(tmpD, { recursive: true });
  await browser.close({ silent: true });
  if (!bulgular.size) console.log(`UZUV DENETİMİ: ${liste.length} kare tarandı, sorun yok.`);
  else {
    console.log(`UZUV DENETİMİ: ${liste.length} kare tarandı, ${bulgular.size} sorun türü:`);
    for (const [k, v] of bulgular) console.log(`  - ${k}  (${v.length} kare) örn: ${v.slice(0, 4).join(" | ")}`);
  }
  if (out && out !== "-") fs.writeFileSync(out, JSON.stringify(Object.fromEntries(bulgular), null, 1));
  process.exit(0);
}
const tmp = fs.mkdtempSync(path.join(root, "out/kt_"));
const files = [];
for (const [i, s] of secs.entries()) {
  const frame = Math.min(comp.durationInFrames - 1, Math.round(Number(s) * comp.fps));
  const f = path.join(tmp, `${String(i).padStart(3, "0")}.png`);
  await renderStill({ composition: comp, serveUrl: serve, output: f, frame, inputProps, scale: olcek, puppeteerInstance: browser, browserExecutable: TAR, chromiumOptions: { gl: "swangle" } });
  // saniye etiketi
  execSync(`ffmpeg -v error -y -i ${f} -vf "drawtext=text='${s}':x=6:y=6:fontsize=22:fontcolor=yellow:box=1:boxcolor=black@0.6" ${f}.l.png && mv ${f}.l.png ${f}`);
  files.push(f);
}
await browser.close({ silent: true });
const rows = Math.ceil(files.length / sutun);
// PIL ile döşe (ffmpeg tile bazen ilk kareleri düşürüyordu)
execSync(`python3 -c "import sys;from PIL import Image;fs=sys.argv[3:];c=int(sys.argv[2]);ims=[Image.open(f).convert('RGB') for f in fs];w=max(i.width for i in ims);h=max(i.height for i in ims);n=min(c,len(ims));r=(len(ims)+c-1)//c;T=Image.new('RGB',(w*n,h*r));[T.paste(im,((k%c)*w,(k//c)*h)) for k,im in enumerate(ims)];T.save(sys.argv[1])" ${out} ${sutun} ${files.join(" ")}`);
fs.rmSync(tmp, { recursive: true });
console.log("tamam", out, comp.durationInFrames / comp.fps, "sn");
