/* B16 dokuları (kodla, ücretsiz; tohumlu, her karede aynı): hamam ve 80'ler sokağı. GENEL.
   mermer(): beyaz-gri damarlı mermer (karo derzli ya da derzsiz) · siva(): kireç sıva (lekeli, nem izli) · ahsap(): eski ahşap kapı tahtası
   kaldirim(): Arnavut kaldırımı (yuvarlak taşlar) · asfalt(): yamalı asfalt · cephe(): apartman cephesi (pencere ızgarası, perde, kepenk)
   tabela(): uydurma dükkân tabelası (yazı + zemin; marka/logo YOK) · gokyuzu(): sabah gökyüzü degrade. */
import * as THREE from "three";
import { tohum } from "./doku";

const tuval = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
};
const doku = (c: HTMLCanvasElement, srgb = true) => {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
};

/** damarlı mermer; karo: doku karesindeki karo sayısı (0 = derzsiz levha); ton: [r,g,b] taban */
export const mermer = (sid = 3, karo = 2, ton: [number, number, number] = [228, 224, 216], derz = "#a49c90") => {
  const S = 1024, r = tohum(sid);
  const [c, g] = tuval(S, S);
  g.fillStyle = `rgb(${ton.join(",")})`;
  g.fillRect(0, 0, S, S);
  // bulutlu taban
  for (let k = 0; k < 260; k++) {
    const x = r() * S, y = r() * S, rr = 30 + r() * 140, v = (r() - 0.5) * 22;
    const grd = g.createRadialGradient(x, y, 0, x, y, rr);
    grd.addColorStop(0, `rgba(${ton[0] + v},${ton[1] + v},${ton[2] + v - 4},0.35)`);
    grd.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grd;
    g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }
  // damarlar: kıvrımlı ince gri çizgiler, dallanır
  for (let k = 0; k < 16; k++) {
    let x = r() * S, y = r() * S, a = r() * Math.PI * 2;
    g.strokeStyle = `rgba(120,112,104,${0.18 + r() * 0.3})`;
    g.lineWidth = 0.8 + r() * 2.2;
    g.beginPath();
    g.moveTo(x, y);
    for (let i = 0; i < 60; i++) {
      a += (r() - 0.5) * 0.7;
      x += Math.cos(a) * 14;
      y += Math.sin(a) * 14;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  if (karo > 0) {
    g.strokeStyle = derz;
    g.lineWidth = 4;
    for (let i = 0; i <= karo; i++) {
      g.beginPath(); g.moveTo((i * S) / karo, 0); g.lineTo((i * S) / karo, S); g.stroke();
      g.beginPath(); g.moveTo(0, (i * S) / karo); g.lineTo(S, (i * S) / karo); g.stroke();
    }
  }
  return doku(c);
};

/** kireç sıva: kirli beyaz, nem lekeleri (alt kenara doğru koyulaşır), ince çatlaklar */
export const siva = (sid = 5, ton: [number, number, number] = [226, 216, 196], nem = 0.5) => {
  const S = 512, r = tohum(sid);
  const [c, g] = tuval(S, S);
  g.fillStyle = `rgb(${ton.join(",")})`;
  g.fillRect(0, 0, S, S);
  for (let k = 0; k < 3000; k++) {
    const v = (r() - 0.5) * 26;
    g.fillStyle = `rgba(${ton[0] + v},${ton[1] + v},${ton[2] + v},0.35)`;
    g.fillRect(r() * S, r() * S, 2 + r() * 6, 2 + r() * 6);
  }
  for (let k = 0; k < 18 * nem; k++) {
    const x = r() * S, y = r() * S, rr = 20 + r() * 80;
    const grd = g.createRadialGradient(x, y, 0, x, y, rr);
    grd.addColorStop(0, "rgba(120,100,70,0.18)");
    grd.addColorStop(1, "rgba(120,100,70,0)");
    g.fillStyle = grd;
    g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }
  g.strokeStyle = "rgba(90,80,64,0.25)";
  for (let k = 0; k < 6; k++) {
    let x = r() * S, y = r() * S;
    g.beginPath(); g.moveTo(x, y);
    for (let i = 0; i < 8; i++) { x += (r() - 0.5) * 30; y += r() * 20; g.lineTo(x, y); }
    g.stroke();
  }
  return doku(c);
};

/** eski ahşap: dikey tahtalar, damar, aşınma; ton koyu ceviz */
export const ahsap = (sid = 7, ton: [number, number, number] = [104, 70, 44]) => {
  const S = 512, r = tohum(sid);
  const [c, g] = tuval(S, S);
  const n = 5, w = S / n;
  for (let i = 0; i < n; i++) {
    const v = (r() - 0.5) * 24;
    g.fillStyle = `rgb(${ton[0] + v},${ton[1] + v},${ton[2] + v})`;
    g.fillRect(i * w, 0, w, S);
    for (let k = 0; k < 40; k++) {
      g.strokeStyle = `rgba(40,24,12,${0.1 + r() * 0.25})`;
      g.lineWidth = 1 + r() * 2;
      const x = i * w + r() * w;
      g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (r() - 0.5) * 20, S * 0.3, x + (r() - 0.5) * 20, S * 0.7, x + (r() - 0.5) * 10, S); g.stroke();
    }
    g.fillStyle = "rgba(20,12,6,0.7)";
    g.fillRect(i * w, 0, 3, S);
  }
  return doku(c);
};

/** Arnavut kaldırımı: düzensiz yuvarlak taşlar, aralarda toprak; ıslak: parlaklık lekeleri */
export const kaldirim = (sid = 11) => {
  const S = 1024, r = tohum(sid);
  const [c, g] = tuval(S, S);
  g.fillStyle = "#4a443c";
  g.fillRect(0, 0, S, S);
  const a = 46;
  for (let j = 0; j < S / a + 1; j++) for (let i = 0; i < S / a + 1; i++) {
    const x = i * a + (j % 2) * a * 0.5 + (r() - 0.5) * 10, y = j * a + (r() - 0.5) * 10, v = (r() - 0.5) * 30;
    const grd = g.createRadialGradient(x - 6, y - 8, 2, x, y, a * 0.55);
    grd.addColorStop(0, `rgb(${150 + v},${144 + v},${132 + v})`);
    grd.addColorStop(1, `rgb(${92 + v},${86 + v},${78 + v})`);
    g.fillStyle = grd;
    g.beginPath();
    g.ellipse(x, y, a * (0.42 + r() * 0.08), a * (0.38 + r() * 0.08), r() * 3, 0, Math.PI * 2);
    g.fill();
  }
  return doku(c);
};

export const asfalt = (sid = 13) => {
  const S = 1024, r = tohum(sid);
  const [c, g] = tuval(S, S);
  g.fillStyle = "#57534e";
  g.fillRect(0, 0, S, S);
  for (let k = 0; k < 9000; k++) {
    const v = 70 + r() * 60;
    g.fillStyle = `rgba(${v},${v - 2},${v - 4},0.5)`;
    g.fillRect(r() * S, r() * S, 2, 2);
  }
  for (let k = 0; k < 7; k++) {   // yamalar
    g.fillStyle = `rgba(40,38,36,${0.3 + r() * 0.3})`;
    g.fillRect(r() * S, r() * S, 80 + r() * 200, 60 + r() * 140);
  }
  return doku(c);
};

/** apartman cephesi (bir kat = doku yüksekliğinin 1/kat'ı). renk: sıva; pencere: çerçeve rengi. Bazı camlarda tül perde, bazılarında
 *  ahşap panjur; zemin kat yok (dükkânlar ayrı). */
export const cephe = (sid: number, renk: string, kat = 4, pen = 3, cerceve = "#e8e2d4") => {
  const W = 512, H = 512, r = tohum(sid);
  const [c, g] = tuval(W, H);
  g.fillStyle = renk;
  g.fillRect(0, 0, W, H);
  for (let k = 0; k < 1500; k++) { g.fillStyle = `rgba(0,0,0,${r() * 0.06})`; g.fillRect(r() * W, r() * H, 3, 3); }
  // kat silmeleri + yağmur izleri
  for (let i = 0; i <= kat; i++) { g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(0, (i * H) / kat - 3, W, 6); }
  for (let k = 0; k < 10; k++) {
    const x = r() * W, y = r() * H;
    const grd = g.createLinearGradient(x, y, x, y + 120);
    grd.addColorStop(0, "rgba(40,30,20,0.16)");
    grd.addColorStop(1, "rgba(40,30,20,0)");
    g.fillStyle = grd;
    g.fillRect(x, y, 10 + r() * 16, 120);
  }
  const ph = H / kat, pw = W / pen;
  for (let j = 0; j < kat; j++) for (let i = 0; i < pen; i++) {
    const x = i * pw + pw * 0.24, y = j * ph + ph * 0.18, w = pw * 0.52, h = ph * 0.6;
    g.fillStyle = "rgba(0,0,0,0.25)";
    g.fillRect(x - 6, y - 6, w + 12, h + 16);
    g.fillStyle = cerceve;
    g.fillRect(x - 4, y - 4, w + 8, h + 8);
    const cam = r();
    g.fillStyle = cam < 0.5 ? "#2c3238" : "#3e464c";
    g.fillRect(x, y, w, h);
    // gökyüzü yansıması
    const grd = g.createLinearGradient(x, y, x + w, y + h);
    grd.addColorStop(0, "rgba(200,220,235,0.35)");
    grd.addColorStop(0.5, "rgba(200,220,235,0.05)");
    grd.addColorStop(1, "rgba(200,220,235,0.2)");
    g.fillStyle = grd;
    g.fillRect(x, y, w, h);
    if (r() < 0.55) { g.fillStyle = "rgba(240,236,226,0.75)"; g.fillRect(x, y, w, h * (0.5 + r() * 0.5)); g.strokeStyle = "rgba(200,190,170,0.6)"; for (let q = 0; q < 6; q++) { g.beginPath(); g.moveTo(x + (q * w) / 6, y); g.lineTo(x + (q * w) / 6, y + h * 0.9); g.stroke(); } }
    if (r() < 0.3) { g.fillStyle = "#6a4a2e"; g.fillRect(x - 4, y - 4, w * 0.3, h + 8); g.fillRect(x + w * 0.7 + 4, y - 4, w * 0.3, h + 8); }
    g.fillStyle = cerceve;
    g.fillRect(x + w / 2 - 2, y, 4, h);
    g.fillRect(x - 8, y + h + 4, w + 16, 8);   // denizlik
  }
  return doku(c);
};

/** uydurma tabela: zemin + yazı (Türkçe, dönem harfleri: kalın sans/serif) */
export const tabela = (yazi: string, zemin = "#1e3a6a", renk = "#f4ecd8", w = 1024, h = 192, serif = false) => {
  const [c, g] = tuval(w, h);
  g.fillStyle = zemin;
  g.fillRect(0, 0, w, h);
  g.strokeStyle = renk;
  g.lineWidth = 8;
  g.strokeRect(14, 14, w - 28, h - 28);
  g.fillStyle = renk;
  let fs = h * 0.52;
  g.font = `${serif ? "bold" : "900"} ${fs}px ${serif ? "Georgia, serif" : "Arial Black, Arial, sans-serif"}`;
  while (g.measureText(yazi).width > w * 0.86 && fs > 10) { fs -= 4; g.font = `${serif ? "bold" : "900"} ${fs}px ${serif ? "Georgia, serif" : "Arial Black, Arial, sans-serif"}`; }
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(yazi, w / 2, h / 2 + 4);
  // eskime
  const r = tohum(yazi.length * 31 + 7);
  for (let k = 0; k < 400; k++) { g.fillStyle = `rgba(0,0,0,${r() * 0.12})`; g.fillRect(r() * w, r() * h, 3, 3); }
  const t = doku(c);
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
};
