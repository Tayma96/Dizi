/* B14 gerçek 3D FPS: kodla üretilen dokular (ücretsiz; tohumlu rastgele, her karede aynı) */
import * as THREE from "three";

export const tohum = (s: number) => () => {
  s = (s * 1664525 + 1013904223) % 4294967296;
  return s / 4294967296;
};

const tuval = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
};

const bitir = (c: HTMLCanvasElement, rx: number, ry: number, srgb = true) => {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
};

/** gürültü serpintisi: binlerce küçük yarı saydam leke (kâğıt/halı dokusu) */
const serp = (g: CanvasRenderingContext2D, w: number, h: number, r: () => number, n: number, renk: string, boy: number, alfa: number) => {
  for (let i = 0; i < n; i++) {
    g.globalAlpha = alfa * (0.4 + r() * 0.6);
    g.fillStyle = renk;
    const s = boy * (0.3 + r());
    g.fillRect(r() * w, r() * h, s, s);
  }
  g.globalAlpha = 1;
};

const leke = (g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, renk: string, a: number) => {
  const gr = g.createRadialGradient(x, y, 0, x, y, Math.max(rx, ry));
  gr.addColorStop(0, renk.replace("A", String(a)));
  gr.addColorStop(0.7, renk.replace("A", String(a * 0.45)));
  gr.addColorStop(1, renk.replace("A", "0"));
  g.save();
  g.translate(x, y);
  g.scale(rx / Math.max(rx, ry), ry / Math.max(rx, ry));
  g.translate(-x, -y);
  g.fillStyle = gr;
  g.beginPath();
  g.arc(x, y, Math.max(rx, ry), 0, Math.PI * 2);
  g.fill();
  g.restore();
};

/** sarı duvar kâğıdı: dikey ince çizgiler + tekrar eden soluk motif + alt kısımda nem lekeleri; 1 doku = 1,2 m x 2,7 m */
export const duvarKagidi = () => {
  const W = 512, H = 1152, r = tohum(1415);
  const [c, g] = tuval(W, H);
  g.fillStyle = "#c8b46c";
  g.fillRect(0, 0, W, H);
  for (let x = 0; x < W; x += 32) {
    g.fillStyle = "rgba(120,100,40,0.10)";
    g.fillRect(x, 0, 3, H);
    g.fillStyle = "rgba(255,240,170,0.10)";
    g.fillRect(x + 14, 0, 2, H);
  }
  // motif: küçük baklava (duvar kâğıdı deseni), satırlar kaydırmalı
  g.strokeStyle = "rgba(110,90,35,0.22)";
  g.lineWidth = 2;
  for (let y = 24, k = 0; y < H; y += 48, k++) {
    for (let x = (k % 2) * 32 + 16; x < W; x += 64) {
      g.beginPath();
      g.moveTo(x, y - 9); g.lineTo(x + 6, y); g.lineTo(x, y + 9); g.lineTo(x - 6, y); g.closePath();
      g.stroke();
    }
  }
  serp(g, W, H, r, 9000, "#7a6630", 2, 0.12);
  serp(g, W, H, r, 4000, "#efe0a0", 2, 0.1);
  // nem: alttan yükselen kahverengi lekeler, üstte sararmış tavan izi
  for (let i = 0; i < 5; i++) leke(g, r() * W, H - 40 - r() * 160, 60 + r() * 120, 90 + r() * 200, "rgba(95,70,25,A)", 0.22);
  const ust = g.createLinearGradient(0, 0, 0, 120);
  ust.addColorStop(0, "rgba(90,70,20,0.28)");
  ust.addColorStop(1, "rgba(90,70,20,0)");
  g.fillStyle = ust;
  g.fillRect(0, 0, W, 120);
  // süpürgelik
  g.fillStyle = "#6e5a2c";
  g.fillRect(0, H - 34, W, 34);
  g.fillStyle = "rgba(255,230,160,0.25)";
  g.fillRect(0, H - 34, W, 3);
  return bitir(c, 1, 1);
};

/** nemli halı: benekli bej-sarı, koyu ıslak adalar */
export const hali = (tekrar: number) => {
  const W = 1024, r = tohum(907);
  const [c, g] = tuval(W, W);
  g.fillStyle = "#9c8f58";
  g.fillRect(0, 0, W, W);
  serp(g, W, W, r, 60000, "#6f6436", 2, 0.35);
  serp(g, W, W, r, 40000, "#c4b476", 2, 0.3);
  for (let i = 0; i < 7; i++) leke(g, r() * W, r() * W, 80 + r() * 160, 60 + r() * 140, "rgba(60,52,25,A)", 0.3);
  return bitir(c, tekrar, tekrar);
};

/** asma tavan karosu (0,6 m), noktalı; tek doku = 1 karo */
export const tavanKaro = (tekrar: number) => {
  const W = 256, r = tohum(33);
  const [c, g] = tuval(W, W);
  g.fillStyle = "#d6cda4";
  g.fillRect(0, 0, W, W);
  serp(g, W, W, r, 2500, "#8f8660", 1.6, 0.35);
  g.fillStyle = "#8c835e";
  g.fillRect(0, 0, W, 5);
  g.fillRect(0, 0, 5, W);
  if (r() < 0.6) leke(g, r() * W, r() * W, 40 + r() * 40, 30 + r() * 30, "rgba(120,95,40,A)", 0.25);
  return bitir(c, tekrar, tekrar);
};

/** pürüzlülük için gri gürültü (srgb değil) */
export const gurultu = (tekrar: number, sid = 5) => {
  const W = 256, r = tohum(sid);
  const [c, g] = tuval(W, W);
  g.fillStyle = "#b0b0b0";
  g.fillRect(0, 0, W, W);
  serp(g, W, W, r, 12000, "#ffffff", 2, 0.3);
  serp(g, W, W, r, 12000, "#404040", 2, 0.3);
  return bitir(c, tekrar, tekrar, false);
};

/** beton (depo zemini/duvarı) */
export const beton = (tekrar: number, renk = "#77726a", sid = 71) => {
  const W = 512, r = tohum(sid);
  const [c, g] = tuval(W, W);
  g.fillStyle = renk;
  g.fillRect(0, 0, W, W);
  serp(g, W, W, r, 30000, "#4a4640", 2, 0.25);
  serp(g, W, W, r, 20000, "#9a958a", 2, 0.2);
  for (let i = 0; i < 6; i++) leke(g, r() * W, r() * W, 50 + r() * 110, 40 + r() * 100, "rgba(40,36,30,A)", 0.25);
  return bitir(c, tekrar, tekrar);
};
