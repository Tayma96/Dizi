/* Havuz odaları / boru dokuları (kodla, ücretsiz; tohumlu, her karede aynı). B15 (724-16) aşama 3; genel.
   fayans(): kare beyaz fayans + gri derz (renk + pürüz); her fayans tonu çok az farklı, derzde kirlilik, ara ara kireç lekesi.
   kostik(): su kostiği (parlak kıvrımlı ağ), tekrarlanır; offset kaydırılarak canlandırılır.
   catlak(): tek fayansta merkezden yayılan çatlak (saydam zemin).
   radyal(): yumuşak dairesel leke (ışık havuzu, ıslaklık). */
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

/** n×n fayans (bir doku karesi = n fayans; fayans kenarı dünya ölçüsünde ~0,15 m önerilir). renk: fayans tonu, derz: derz rengi */
export const fayans = (n = 8, renk: [number, number, number] = [236, 240, 238], derz = "#9aa3a3", sid = 41) => {
  const S = 1024, r = tohum(sid), a = S / n, dz = Math.max(3, a * 0.07);
  const [c, g] = tuval(S, S);
  g.fillStyle = derz;
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const v = (r() - 0.5) * 7;
    const x = i * a + dz / 2, y = j * a + dz / 2, w = a - dz;
    const grd = g.createLinearGradient(x, y, x + w, y + w);
    grd.addColorStop(0, `rgb(${renk[0] + v + 3},${renk[1] + v + 3},${renk[2] + v + 3})`);
    grd.addColorStop(1, `rgb(${renk[0] + v - 5},${renk[1] + v - 5},${renk[2] + v - 4})`);
    g.fillStyle = grd;
    g.fillRect(x, y, w, w);
    // sır parlaması (her fayansta hafif)
    g.fillStyle = "rgba(255,255,255,0.18)";
    g.fillRect(x + w * 0.08, y + w * 0.08, w * 0.5, w * 0.06);
    if (r() < 0.07) {   // kireç / su lekesi
      g.fillStyle = `rgba(190,196,180,${0.12 + r() * 0.18})`;
      g.beginPath();
      g.ellipse(x + w * r(), y + w * r(), w * (0.2 + r() * 0.3), w * (0.1 + r() * 0.2), r() * 3, 0, Math.PI * 2);
      g.fill();
    }
  }
  // derzde kir: alt yarıya doğru koyulaşan gri
  for (let k = 0; k < 400; k++) {
    const i = Math.floor(r() * n), j = Math.floor(r() * n), yatay = r() < 0.5;
    g.fillStyle = `rgba(90,96,92,${0.1 + r() * 0.25})`;
    if (yatay) g.fillRect(i * a, j * a - dz / 2, a, dz); else g.fillRect(i * a - dz / 2, j * a, dz, a);
  }
  return doku(c);
};

/** su kostiği: parlak kıvrımlı ağ (siyah zemin; additive kullanılır) */
export const kostik = (sid = 9) => {
  const S = 512, r = tohum(sid);
  const [c, g] = tuval(S, S);
  g.fillStyle = "#000";
  g.fillRect(0, 0, S, S);
  g.lineCap = "round";
  for (let k = 0; k < 140; k++) {
    const x = r() * S, y = r() * S, R = 18 + r() * 46;
    g.strokeStyle = `rgba(255,255,255,${0.25 + r() * 0.5})`;
    g.lineWidth = 1.5 + r() * 3.5;
    g.beginPath();
    const a0 = r() * 6.28;
    for (let u = 0; u <= 1.001; u += 0.1) {
      const a = a0 + u * (1.2 + r() * 0.5), rr = R * (0.85 + 0.3 * Math.sin(u * 7 + k));
      const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
      if (u === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.stroke();
    // kenarlardan taşan kopya (dikişsiz tekrar)
    for (const [ox, oy] of [[S, 0], [-S, 0], [0, S], [0, -S]]) if (x + ox > -60 && x + ox < S + 60 && y + oy > -60 && y + oy < S + 60) {
      g.beginPath();
      for (let u = 0; u <= 1.001; u += 0.1) {
        const a = a0 + u * 1.4, rr = R;
        const px = x + ox + Math.cos(a) * rr, py = y + oy + Math.sin(a) * rr;
        if (u === 0) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.stroke();
    }
  }
  const t = doku(c, false);
  return t;
};

/** tek fayansta çatlak: merkezden 5-7 kol, ince ikincil dallar (saydam zemin, koyu çizgi + açık kenar) */
export const catlak = (sid = 77) => {
  const S = 256, r = tohum(sid);
  const [c, g] = tuval(S, S);
  g.clearRect(0, 0, S, S);
  const kol = 6;
  for (let k = 0; k < kol; k++) {
    let a = (k / kol) * 6.28 + (r() - 0.5) * 0.6, x = S / 2, y = S / 2;
    const yol: [number, number][] = [[x, y]];
    for (let s = 0; s < 7; s++) {
      a += (r() - 0.5) * 0.7;
      x += Math.cos(a) * (10 + r() * 12);
      y += Math.sin(a) * (10 + r() * 12);
      yol.push([x, y]);
      if (r() < 0.3) {
        g.strokeStyle = "rgba(60,66,66,0.55)";
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + Math.cos(a + 1) * 14, y + Math.sin(a + 1) * 14);
        g.stroke();
      }
    }
    for (const [lw, st] of [[4, "rgba(255,255,255,0.5)"], [2, "rgba(40,46,46,0.9)"]] as const) {
      g.strokeStyle = st;
      g.lineWidth = lw;
      g.beginPath();
      yol.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
      g.stroke();
    }
  }
  g.fillStyle = "rgba(40,46,46,0.8)";
  g.beginPath();
  g.arc(S / 2, S / 2, 5, 0, 6.28);
  g.fill();
  return doku(c);
};

/** yumuşak dairesel leke (merkez beyaz, kenar saydam) */
export const radyal = (sert = 0.0) => {
  const S = 256;
  const [c, g] = tuval(S, S);
  const grd = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(Math.max(0.05, sert), "rgba(255,255,255,0.75)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, S, S);
  return doku(c, false);
};
