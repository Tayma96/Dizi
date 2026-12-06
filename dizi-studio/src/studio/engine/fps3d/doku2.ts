/* B15 gerçekçi backrooms dokuları (kodla, ücretsiz; tohumlu, her karede aynı).
   Duvar kâğıdı (rulo dikişi, nem halkası, akıntı, sürtme), ıslak halı (renk + pürüzlülük + kabarıklık aynı lekelerden),
   akustik tavan karosu atlası (çatlaklı, lekeli, T-ızgaralı), floresan kapak (prizma, tüpler, kararmış uçlar, ölü böcek). */
import * as THREE from "three";
import { tohum } from "./doku";

const tuval = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
};

const doku = (c: HTMLCanvasElement, rx: number, ry: number, srgb = true) => {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
};

/** düşük frekanslı bulut (fbm): küçük rastgele ızgara büyütülerek üst üste */
const bulut = (g: CanvasRenderingContext2D, w: number, h: number, r: () => number, renkA: string, renkB: string, alfa: number, oktav = [6, 14, 32]) => {
  for (const n of oktav) {
    const [c2, g2] = tuval(n, Math.max(2, Math.round((n * h) / w)));
    for (let y = 0; y < c2.height; y++) for (let x = 0; x < n; x++) {
      g2.fillStyle = r() < 0.5 ? renkA : renkB;
      g2.globalAlpha = r();
      g2.fillRect(x, y, 1, 1);
    }
    g.save();
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = "high";
    g.globalAlpha = alfa * (14 / n) ** 0.4;
    g.drawImage(c2, 0, 0, w, h);
    g.restore();
  }
};

const serp = (g: CanvasRenderingContext2D, w: number, h: number, r: () => number, n: number, renk: string, boy: number, alfa: number) => {
  g.fillStyle = renk;
  for (let i = 0; i < n; i++) {
    g.globalAlpha = alfa * (0.35 + r() * 0.65);
    const s = boy * (0.4 + r());
    g.fillRect(r() * w, r() * h, s, s);
  }
  g.globalAlpha = 1;
};

/** düzensiz leke kenarı (kutupsal gürültü) */
const lekeYol = (g: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, r: () => number, n = 64) => {
  const a = new Array(6).fill(0).map(() => r() * Math.PI * 2), m = new Array(6).fill(0).map((_, j) => (r() * 0.16) / (1 + j * 0.8));
  g.beginPath();
  for (let i = 0; i <= n; i++) {
    const th = (i / n) * Math.PI * 2;
    let k = 1;
    for (let j = 0; j < 6; j++) k += m[j] * Math.sin(th * (j + 1) + a[j]);
    const x = cx + Math.cos(th) * rx * k, y = cy + Math.sin(th) * ry * k;
    if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.closePath();
};

/** su lekesi: soluk iç + koyu "gelgit" halkası (kuruyan suyun kenarında biriken kir) */
const suLekesi = (g: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, r: () => number, ic: string, kenar: string, k = 1) => {
  for (let h = 0; h < 2; h++) {
    const s = 1 - h * 0.3;
    lekeYol(g, cx, cy + (1 - s) * ry * 0.5, rx * s, ry * s, r);
    g.filter = "blur(5px)";
    g.fillStyle = ic;
    g.globalAlpha = 0.14 * k;
    g.fill();
    g.filter = "blur(1.2px)";
    g.strokeStyle = kenar;
    g.lineWidth = 2 + r() * 2.5;
    g.globalAlpha = (0.3 - h * 0.08) * k;
    g.stroke();
  }
  g.filter = "none";
  g.globalAlpha = 1;
};

/** DUVAR KÂĞIDI: doku = 1,06 m (iki rulo) x tavan yüksekliği. Seviye 0 sarısı, ince dikey çizgi + soluk küçük motif. */
export const duvarKagidi2 = () => {
  const W = 1024, H = 2656, r = tohum(5151);
  const [c, g] = tuval(W, H);
  g.fillStyle = "#cbb66d";
  g.fillRect(0, 0, W, H);
  // rulo farkı (iki rulo hafif farklı ton: güneşte solmuş/sonradan yapıştırılmış)
  g.fillStyle = "#d8c47c";
  g.globalAlpha = 0.18;
  g.fillRect(512, 0, 512, H);
  g.globalAlpha = 1;
  bulut(g, W, H, r, "#8a7334", "#efdf9c", 0.13);
  // desen: ince dikey çizgiler (çift), aralarda küçük kesik zikzak
  for (let x = 0; x < W; x += 64) {
    g.fillStyle = "rgba(118,96,38,0.2)";
    g.fillRect(x + 6, 0, 2, H);
    g.fillRect(x + 12, 0, 1, H);
    g.fillStyle = "rgba(255,244,190,0.10)";
    g.fillRect(x + 9, 0, 1, H);
  }
  g.strokeStyle = "rgba(112,90,34,0.2)";
  g.lineWidth = 2;
  for (let y = 20, k = 0; y < H; y += 40, k++) {
    for (let x = 32 + (k % 2) * 0; x < W; x += 64) {
      g.beginPath();
      g.moveTo(x - 8, y + 5); g.lineTo(x - 3, y - 4); g.lineTo(x + 2, y + 5); g.lineTo(x + 7, y - 4);
      g.stroke();
    }
  }
  serp(g, W, H, r, 26000, "#6d5a26", 1.6, 0.1);
  serp(g, W, H, r, 16000, "#f4e6aa", 1.6, 0.08);
  // tavandan sızan akıntı izleri (ince, aşağı doğru solan)
  for (let i = 0; i < 9; i++) {
    const x = r() * W, L = 260 + r() * 900, w = 3 + r() * 10;
    const gr = g.createLinearGradient(0, 0, 0, L);
    gr.addColorStop(0, "rgba(96,74,26,0.32)");
    gr.addColorStop(1, "rgba(96,74,26,0)");
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(x - w, 0);
    for (let y = 0; y <= L; y += 40) g.lineTo(x - w * (1 - y / L) + Math.sin(y * 0.02 + i) * 3, y);
    for (let y = L; y >= 0; y -= 40) g.lineTo(x + w * (1 - y / L) + Math.sin(y * 0.02 + i) * 3, y);
    g.fill();
  }
  // alttan yükselen nem (kılcal): birkaç büyük leke, gelgit halkalı
  for (let i = 0; i < 3; i++) {
    const cx = r() * W, rx = 160 + r() * 220, ry = 200 + r() * 360;
    suLekesi(g, cx, H - 40, rx, ry, r, "#7a6024", "#5a4416", 0.45);
  }
  // tavan dibi kararma + alt kirlilik (köşe kapanması)
  const ust = g.createLinearGradient(0, 0, 0, 220);
  ust.addColorStop(0, "rgba(70,55,18,0.42)");
  ust.addColorStop(1, "rgba(70,55,18,0)");
  g.fillStyle = ust;
  g.fillRect(0, 0, W, 220);
  const alt = g.createLinearGradient(0, H - 380, 0, H);
  alt.addColorStop(0, "rgba(60,48,16,0)");
  alt.addColorStop(1, "rgba(60,48,16,0.38)");
  g.fillStyle = alt;
  g.fillRect(0, H - 380, W, 380);
  // sürtme izleri (bel hizası: 0,8-1,1 m; omuz/çanta)
  for (let i = 0; i < 7; i++) {
    const y = H - (0.8 + r() * 0.35) * (H / 2.75), x = r() * W;
    g.save();
    g.translate(x, y);
    g.rotate((r() - 0.5) * 0.4);
    g.fillStyle = "rgba(90,84,70,0.10)";
    g.fillRect(-60 - r() * 80, -4, 120 + r() * 160, 6 + r() * 8);
    g.restore();
  }
  // rulo dikişleri: ince açık çizgi + gölge; x=512 dikişi üstte hafif kalkmış (koyu aralık)
  for (const x of [0, 511]) {
    g.fillStyle = "rgba(255,246,200,0.35)";
    g.fillRect(x, 0, 2, H);
    g.fillStyle = "rgba(70,54,16,0.28)";
    g.fillRect(x + 2, 0, 1, H);
  }
  const kalk = g.createLinearGradient(0, 0, 0, 420);
  kalk.addColorStop(0, "rgba(40,30,8,0.55)");
  kalk.addColorStop(1, "rgba(40,30,8,0)");
  g.fillStyle = kalk;
  g.beginPath();
  g.moveTo(509, 0); g.lineTo(519, 0); g.lineTo(512, 420); g.closePath();
  g.fill();
  return doku(c, 1, 1);
};

export type HaliSeti = { renk: THREE.CanvasTexture; puruz: THREE.CanvasTexture; kabar: THREE.CanvasTexture };

/** ISLAK HALI: doku = 2,4 m; renk, pürüzlülük (ıslak = parlak), kabarıklık aynı lekelerden */
export const hali2 = (tekrar: number): HaliSeti => {
  const W = 2048, r0 = tohum(8080);
  const lekeler = new Array(9).fill(0).map(() => ({ x: r0() * W, y: r0() * W, rx: 70 + r0() * 200, ry: 50 + r0() * 160, k: 0.4 + r0() * 0.5, s: Math.floor(r0() * 1e6) }));
  const [c, g] = tuval(W, W);
  g.fillStyle = "#a39256";
  g.fillRect(0, 0, W, W);
  bulut(g, W, W, tohum(81), "#6f6233", "#cbbb7c", 0.18, [5, 11, 26, 60]);
  // ilmek tüy: yoğun ince benek
  serp(g, W, W, tohum(82), 260000, "#5f5428", 2, 0.28);
  serp(g, W, W, tohum(83), 200000, "#d2c387", 2, 0.24);
  // yürüme izi (seyrek, ezilmiş tüy: biraz koyu, uzun bant)
  g.save();
  g.globalAlpha = 0.0;
  g.fillStyle = "#4a4020";
  g.translate(W * 0.5, W * 0.5);
  g.rotate(0.35);
  g.fillRect(-W, -90, W * 2, 180);
  g.restore();
  // ıslak adalar (koyu, kenarı yumuşak)
  for (const l of lekeler) {
    const rr = tohum(l.s);
    for (let k = 0; k < 4; k++) {
      lekeYol(g, l.x, l.y, l.rx * (1 - k * 0.18), l.ry * (1 - k * 0.18), rr);
      g.filter = `blur(${26 - k * 5}px)`;
      g.fillStyle = "#4a3e1a";
      g.globalAlpha = 0.11 * l.k;
      g.fill();
    }
  }
  g.filter = "none";
  g.globalAlpha = 1;
  // halı birleşim dikişi

  // pürüzlülük: kuru 0,95, ıslak 0,32 (parlak yansıma)
  const [c2, g2] = tuval(1024, 1024);
  g2.fillStyle = "#f0f0f0";
  g2.fillRect(0, 0, 1024, 1024);
  serp(g2, 1024, 1024, tohum(84), 40000, "#c8c8c8", 2, 0.4);
  for (const l of lekeler) {
    const rr = tohum(l.s);
    for (let k = 0; k < 4; k++) {
      lekeYol(g2, l.x / 2, l.y / 2, (l.rx * (1 - k * 0.18)) / 2, (l.ry * (1 - k * 0.18)) / 2, rr);
      g2.filter = `blur(${13 - k * 2.5}px)`;
      g2.fillStyle = "#3a3a3a";
      g2.globalAlpha = 0.3 * l.k;
      g2.fill();
      g2.filter = "none";
    }
  }
  g2.globalAlpha = 1;
  // kabarıklık (tüy)
  const [c3, g3] = tuval(512, 512);
  g3.fillStyle = "#808080";
  g3.fillRect(0, 0, 512, 512);
  serp(g3, 512, 512, tohum(85), 30000, "#ffffff", 1.5, 0.35);
  serp(g3, 512, 512, tohum(86), 30000, "#000000", 1.5, 0.35);
  const set = { renk: doku(c, tekrar, tekrar), puruz: doku(c2, tekrar, tekrar, false), kabar: doku(c3, tekrar * 4, tekrar * 4, false) };
  // aynalı tekrar: kenarlar dikişsiz birleşir (halıda ızgara çizgisi okunmaz)
  for (const t of Object.values(set)) t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
  return set;
};

/** TAVAN: 4x4 karo (0,6 m) atlası = 2,4 m; çatlaklı akustik karo, T-ızgara, bazı karolarda su lekesi, bir karo yeni (beyaz) */
export const tavan2 = (tekrar: number) => {
  const T = 256, N = 4, W = T * N, r = tohum(4242);
  const [c, g] = tuval(W, W);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x0 = i * T, y0 = j * T;
    const yeni = i === 2 && j === 1;
    g.fillStyle = yeni ? "#e8e3cd" : "#ddd5b2";
    g.fillRect(x0, y0, T, T);
    g.save();
    g.beginPath();
    g.rect(x0, y0, T, T);
    g.clip();
    // çatlaklı desen: kısa kıvrık koyu çizgiler + iğne delikleri
    g.strokeStyle = "rgba(110,100,70,0.28)";
    g.lineWidth = 1.2;
    for (let k = 0; k < 150; k++) {
      const x = x0 + r() * T, y = y0 + r() * T;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + (r() - 0.5) * 14, y + (r() - 0.5) * 14, x + (r() - 0.5) * 16, y + (r() - 0.5) * 16);
      g.stroke();
    }
    serp(g, W, W, r, 0, "#000", 1, 0);
    for (let k = 0; k < 500; k++) {
      g.fillStyle = "rgba(90,82,58,0.35)";
      g.fillRect(x0 + r() * T, y0 + r() * T, 1.4, 1.4);
    }
    // sararma: karo ortası biraz koyu (nem/sigara)
    const gr = g.createRadialGradient(x0 + T / 2, y0 + T / 2, 10, x0 + T / 2, y0 + T / 2, T * 0.7);
    gr.addColorStop(0, "rgba(120,100,50,0.10)");
    gr.addColorStop(1, "rgba(120,100,50,0)");
    g.fillStyle = gr;
    g.fillRect(x0, y0, T, T);
    if (!yeni && r() < 0.22) suLekesi(g, x0 + T * (0.3 + r() * 0.4), y0 + T * (0.3 + r() * 0.4), 24 + r() * 44, 20 + r() * 36, r, "#9a7a3a", "#7a5a24", 0.55);
    g.restore();
    // karo kenarı (pah: içe doğru gölge)
    g.strokeStyle = "rgba(80,72,48,0.45)";
    g.lineWidth = 3;
    g.strokeRect(x0 + 6, y0 + 6, T - 12, T - 12);
  }
  // T-ızgara: açık metal şerit + alt gölge
  for (let k = 0; k <= N; k++) {
    const p = k * T;
    g.fillStyle = "#c9c4ae";
    g.fillRect(p - 5, 0, 10, W);
    g.fillRect(0, p - 5, W, 10);
    g.fillStyle = "rgba(255,255,240,0.5)";
    g.fillRect(p - 5, 0, 2, W);
    g.fillRect(0, p - 5, W, 2);
    g.fillStyle = "rgba(60,54,36,0.35)";
    g.fillRect(p + 5, 0, 2, W);
    g.fillRect(0, p + 5, W, 2);
  }
  return doku(c, tekrar, tekrar);
};

/** FLORESAN KAPAK (0,6 x 1,2 m): prizmatik plastik, arkadan iki tüp bandı, tüp uçları kararmış (yaşlı), köşede ölü böcekler.
 *  yas: 0..1 (uç kararması), bocek: sayı */
export const kapak = (yas: number, bocek: number, sid: number) => {
  const W = 256, H = 512, r = tohum(sid);
  const [c, g] = tuval(W, H);
  g.fillStyle = "#b8b29a";
  g.fillRect(0, 0, W, H);
  // tüp bantları (yumuşak, parlak)
  for (const x of [0.3, 0.7]) {
    const gr = g.createLinearGradient(W * x - 60, 0, W * x + 60, 0);
    gr.addColorStop(0, "rgba(255,252,236,0)");
    gr.addColorStop(0.5, "rgba(255,252,236,1)");
    gr.addColorStop(1, "rgba(255,252,236,0)");
    g.fillStyle = gr;
    g.fillRect(W * x - 60, 14, 120, H - 28);
  }
  // genel parlaklık (kapak saçılması)
  g.fillStyle = "rgba(255,250,228,0.55)";
  g.fillRect(0, 0, W, H);
  // prizma dokusu: küçük nokta ızgara
  for (let y = 2; y < H; y += 5) for (let x = (y % 10 ? 2 : 4); x < W; x += 5) {
    g.fillStyle = "rgba(120,110,80,0.07)";
    g.fillRect(x, y, 2, 2);
  }
  // tüp uçları kararması (yaşlanmış floresan)
  if (yas > 0) for (const x of [0.3, 0.7]) for (const y of [24, H - 24]) {
    const gr = g.createRadialGradient(W * x, y, 2, W * x, y, 46);
    gr.addColorStop(0, `rgba(70,62,44,${0.6 * yas})`);
    gr.addColorStop(1, "rgba(70,62,44,0)");
    g.fillStyle = gr;
    g.fillRect(W * x - 50, y - 50, 100, 100);
  }
  // kenarlarda toz birikmesi
  const kn = g.createLinearGradient(0, 0, 40, 0);
  kn.addColorStop(0, "rgba(90,80,50,0.4)");
  kn.addColorStop(1, "rgba(90,80,50,0)");
  g.fillStyle = kn;
  g.fillRect(0, 0, 40, H);
  g.save(); g.translate(W, 0); g.scale(-1, 1); g.fillRect(0, 0, 40, H); g.restore();
  // ölü böcekler (silüet: gövde + bacak)
  for (let i = 0; i < bocek; i++) {
    const x = 20 + r() * 60 + (r() < 0.5 ? 0 : W - 100), y = H - 30 - r() * 90;
    g.save();
    g.translate(x, y);
    g.rotate(r() * Math.PI * 2);
    g.fillStyle = "rgba(30,24,14,0.75)";
    g.beginPath(); g.ellipse(0, 0, 4 + r() * 3, 2 + r(), 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "rgba(30,24,14,0.6)";
    g.lineWidth = 0.8;
    for (let b = 0; b < 3; b++) { g.beginPath(); g.moveTo(-2 + b * 2, 0); g.lineTo(-4 + b * 3, -5); g.moveTo(-2 + b * 2, 0); g.lineTo(-4 + b * 3, 5); g.stroke(); }
    g.restore();
  }
  // ince çerçeve gölgesi
  g.strokeStyle = "rgba(60,54,36,0.6)";
  g.lineWidth = 6;
  g.strokeRect(0, 0, W, H);
  return doku(c, 1, 1);
};

/** ışıma (bloom yedeği / nemli havada hale): yumuşak radyal gradyan, beyaz */
export const hale = () => {
  const W = 256;
  const [c, g] = tuval(W, W);
  const gr = g.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2);
  gr.addColorStop(0, "rgba(255,255,255,1)");
  gr.addColorStop(0.15, "rgba(255,255,255,0.5)");
  gr.addColorStop(0.45, "rgba(255,255,255,0.12)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, W, W);
  return doku(c, 1, 1);
};

/** temas gölgesi şeridi (duvar dibi / tavan köşesi ortam kapanması): bir kenarda koyu, diğerinde saydam (alfa haritası) */
export const kapanma = () => {
  const [c, g] = tuval(4, 128);
  const gr = g.createLinearGradient(0, 0, 0, 128);
  gr.addColorStop(0, "#ffffff");
  gr.addColorStop(0.35, "#5a5a5a");
  gr.addColorStop(1, "#000000");
  g.fillStyle = gr;
  g.fillRect(0, 0, 4, 128);
  const t = new THREE.CanvasTexture(c);
  t.needsUpdate = true;
  return t;
};
