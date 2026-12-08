/* =====================================================================================
 * 2D DÜNYA İZDÜŞÜMÜ (GENEL; B16 P2'de yazıldı). three.js kamerasıyla BİREBİR aynı hesap (Kamera3D/izdus: YXZ, yaw + = sola,
 * yaw 0 = −z'ye bakış), ama WebGL'siz ve hızlı: SVG setler (duvar, raf, tezgâh) dünya metresinde çizilir, kamera değişince
 * perspektif, paralaks ve 180° kendiliğinden doğru olur. Karakterler Karakter3D ile aynı kamerayla oturur.
 *
 *   const c = kamera2d(k, W, H)
 *   c.p(x, y, z)       -> [sx, sy, d]   (d = kameraya derinlik, m)
 *   c.q(pts)           -> SVG path ("M..Z") ya da "" (yakın düzlem kırpması yapılır; kameranın arkasındaki köşe bozulmaz)
 *   c.cz(a, b)         -> çizgi path
 *   c.d(x, y, z)       -> derinlik (sıralama için)
 *   c.af(o, u, v, capa?) -> SVG matrix(...) : yerel 2D çizimi (birim: metre, x sağ, y AŞAĞI) dünyadaki düzleme oturtur
 *                          (o = sol üst köşe, u = sağa birim vektör, v = aşağı birim vektör). Küçük yüzeylerde (tabela, takvim, etiket)
 *                          afin yaklaşım yeterli; büyük duvarlar c.q ile çizilir.
 *   c.olcek(d)         -> 1 m'nin d uzaklıktaki px karşılığı
 * ===================================================================================== */
export type Kam = { x: number; y: number; z: number; yaw: number; pitch: number; roll: number; fov: number };
export type V3 = [number, number, number];

const D2R = Math.PI / 180;
const YAKIN = 0.06;

export const kamera2d = (k: Kam, W = 1080, H = 1920) => {
  const cy = Math.cos(k.yaw * D2R), sy = Math.sin(k.yaw * D2R);
  const cp = Math.cos(k.pitch * D2R), sp = Math.sin(k.pitch * D2R);
  const cr = Math.cos(k.roll * D2R), sr = Math.sin(k.roll * D2R);
  const F = H / 2 / Math.tan((k.fov * D2R) / 2);
  /** dünya -> kamera uzayı [sağ, yukarı, ileri(+)] */
  const cam = (x: number, y: number, z: number): V3 => {
    const dx = x - k.x, dy = y - k.y, dz = z - k.z;
    // Ry^T
    const x1 = dx * cy - dz * sy, z1 = dx * sy + dz * cy;
    // Rx^T
    const y2 = dy * cp + z1 * sp, z2 = -dy * sp + z1 * cp;
    // Rz^T
    const x3 = x1 * cr + y2 * sr, y3 = -x1 * sr + y2 * cr;
    return [x3, y3, -z2];
  };
  const ek = (c: V3): [number, number] => [W / 2 + (F * c[0]) / c[2], H / 2 - (F * c[1]) / c[2]];
  const p = (x: number, y: number, z: number): [number, number, number] => {
    const c = cam(x, y, z);
    const d = Math.max(YAKIN, c[2]);
    return [W / 2 + (F * c[0]) / d, H / 2 - (F * c[1]) / d, c[2]];
  };
  const q = (pts: V3[]): string => {
    const c = pts.map((v) => cam(v[0], v[1], v[2]));
    const out: V3[] = [];
    for (let i = 0; i < c.length; i++) {
      const a = c[i], b = c[(i + 1) % c.length];
      const ai = a[2] >= YAKIN, bi = b[2] >= YAKIN;
      if (ai) out.push(a);
      if (ai !== bi) {
        const u = (YAKIN - a[2]) / (b[2] - a[2]);
        out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, YAKIN]);
      }
    }
    if (out.length < 3) return "";
    return `M ${out.map((v) => { const s = ek(v); return `${s[0].toFixed(1)} ${s[1].toFixed(1)}`; }).join(" L ")} Z`;
  };
  const cz = (a: V3, b: V3): string => {
    let A = cam(...a), B = cam(...b);
    if (A[2] < YAKIN && B[2] < YAKIN) return "";
    if (A[2] < YAKIN) { const u = (YAKIN - A[2]) / (B[2] - A[2]); A = [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, YAKIN]; }
    if (B[2] < YAKIN) { const u = (YAKIN - B[2]) / (A[2] - B[2]); B = [B[0] + (A[0] - B[0]) * u, B[1] + (A[1] - B[1]) * u, YAKIN]; }
    const s = ek(A), e = ek(B);
    return `M ${s[0].toFixed(1)} ${s[1].toFixed(1)} L ${e[0].toFixed(1)} ${e[1].toFixed(1)}`;
  };
  const d = (x: number, y: number, z: number) => cam(x, y, z)[2];
  const af = (o: V3, u: V3, v: V3, capa?: [number, number]): string | null => {
    if (capa) {
      // büyük düzlem (cephe): afin, düzlemin KADRAJ ORTASINA düşen noktasında (capa: yerel a, b) yerel türevle kurulur -> hata kenarlara itilir
      const e = 0.05, [a, b] = capa;
      const A: V3 = [o[0] + u[0] * a + v[0] * b, o[1] + u[1] * a + v[1] * b, o[2] + u[2] * a + v[2] * b];
      const Q0 = p(...A), Q1 = p(A[0] + u[0] * e, A[1] + u[1] * e, A[2] + u[2] * e), Q2 = p(A[0] + v[0] * e, A[1] + v[1] * e, A[2] + v[2] * e);
      if (Q0[2] < YAKIN * 2 || Q1[2] < YAKIN * 2 || Q2[2] < YAKIN * 2) return null;
      const m11 = (Q1[0] - Q0[0]) / e, m12 = (Q1[1] - Q0[1]) / e, m21 = (Q2[0] - Q0[0]) / e, m22 = (Q2[1] - Q0[1]) / e;
      return `matrix(${m11.toFixed(3)} ${m12.toFixed(3)} ${m21.toFixed(3)} ${m22.toFixed(3)} ${(Q0[0] - m11 * a - m21 * b).toFixed(2)} ${(Q0[1] - m12 * a - m22 * b).toFixed(2)})`;
    }
    const P0 = p(...o), P1 = p(o[0] + u[0], o[1] + u[1], o[2] + u[2]), P2 = p(o[0] + v[0], o[1] + v[1], o[2] + v[2]);
    if (P0[2] < YAKIN * 2 || P1[2] < YAKIN * 2 || P2[2] < YAKIN * 2) return null;
    return `matrix(${(P1[0] - P0[0]).toFixed(3)} ${(P1[1] - P0[1]).toFixed(3)} ${(P2[0] - P0[0]).toFixed(3)} ${(P2[1] - P0[1]).toFixed(3)} ${P0[0].toFixed(2)} ${P0[1].toFixed(2)})`;
  };
  const olcek = (dd: number) => F / Math.max(YAKIN, dd);
  /** ekranda görünür mü (kaba): nokta kadrajın pay kadar dışına kadar */
  const icinde = (x: number, y: number, z: number, pay = 200) => { const s = p(x, y, z); return s[2] > YAKIN && s[0] > -pay && s[0] < W + pay && s[1] > -pay && s[1] < H + pay; };
  return { k, F, W, H, cam, p, q, cz, d, af, olcek, icinde };
};
export type Kamera2D = ReturnType<typeof kamera2d>;

/** kutu: 6 yüzden kameraya dönük olanlar (arka yüz ayıklanır), uzaktan yakına sıralı; renk: [ön(−z), arka(+z), sol(−x), sağ(+x), üst, alt] */
export const kutuYuzler = (c: Kamera2D, x1: number, x2: number, y1: number, y2: number, z1: number, z2: number): { ad: "on" | "arka" | "sol" | "sag" | "ust" | "alt"; d: string; uz: number }[] => {
  const yuz: { ad: "on" | "arka" | "sol" | "sag" | "ust" | "alt"; pts: V3[]; n: V3; m: V3 }[] = [
    { ad: "on", pts: [[x1, y1, z1], [x2, y1, z1], [x2, y2, z1], [x1, y2, z1]], n: [0, 0, -1], m: [(x1 + x2) / 2, (y1 + y2) / 2, z1] },
    { ad: "arka", pts: [[x1, y1, z2], [x2, y1, z2], [x2, y2, z2], [x1, y2, z2]], n: [0, 0, 1], m: [(x1 + x2) / 2, (y1 + y2) / 2, z2] },
    { ad: "sol", pts: [[x1, y1, z1], [x1, y1, z2], [x1, y2, z2], [x1, y2, z1]], n: [-1, 0, 0], m: [x1, (y1 + y2) / 2, (z1 + z2) / 2] },
    { ad: "sag", pts: [[x2, y1, z1], [x2, y1, z2], [x2, y2, z2], [x2, y2, z1]], n: [1, 0, 0], m: [x2, (y1 + y2) / 2, (z1 + z2) / 2] },
    { ad: "ust", pts: [[x1, y2, z1], [x2, y2, z1], [x2, y2, z2], [x1, y2, z2]], n: [0, 1, 0], m: [(x1 + x2) / 2, y2, (z1 + z2) / 2] },
    { ad: "alt", pts: [[x1, y1, z1], [x2, y1, z1], [x2, y1, z2], [x1, y1, z2]], n: [0, -1, 0], m: [(x1 + x2) / 2, y1, (z1 + z2) / 2] },
  ];
  const K = c.k;
  return yuz
    .filter((f) => (K.x - f.m[0]) * f.n[0] + (K.y - f.m[1]) * f.n[1] + (K.z - f.m[2]) * f.n[2] > 0)
    .map((f) => ({ ad: f.ad, d: c.q(f.pts), uz: c.d(...f.m) }))
    .sort((a, b) => b.uz - a.uz);
};

/** dikey eksen etrafında döndürülmüş kutu (buzdolabı gibi köşeye çapraz eşyalar): merkez (cx, cz), genişlik w, derinlik dz, açı a (derece, + = saat yönünün tersi yukarıdan) */
export const donukKutu = (c: Kamera2D, cx: number, cz: number, w: number, dz: number, y1: number, y2: number, a: number) => {
  const r = a * D2R, ux = Math.cos(r), uz = -Math.sin(r), vx = Math.sin(r), vz = Math.cos(r);
  const P = (s: number, t: number, y: number): V3 => [cx + ux * s * w / 2 + vx * t * dz / 2, y, cz + uz * s * w / 2 + vz * t * dz / 2];
  const yuz: { ad: string; pts: V3[]; n: V3; m: V3 }[] = [
    { ad: "on", pts: [P(-1, -1, y1), P(1, -1, y1), P(1, -1, y2), P(-1, -1, y2)], n: [-vx, 0, -vz], m: P(0, -1, (y1 + y2) / 2) },
    { ad: "sol", pts: [P(-1, -1, y1), P(-1, 1, y1), P(-1, 1, y2), P(-1, -1, y2)], n: [-ux, 0, -uz], m: P(-1, 0, (y1 + y2) / 2) },
    { ad: "sag", pts: [P(1, -1, y1), P(1, 1, y1), P(1, 1, y2), P(1, -1, y2)], n: [ux, 0, uz], m: P(1, 0, (y1 + y2) / 2) },
    { ad: "ust", pts: [P(-1, -1, y2), P(1, -1, y2), P(1, 1, y2), P(-1, 1, y2)], n: [0, 1, 0], m: P(0, 0, y2) },
  ];
  const K = c.k;
  return { P, yuzler: yuz.filter((f) => (K.x - f.m[0]) * f.n[0] + (K.y - f.m[1]) * f.n[1] + (K.z - f.m[2]) * f.n[2] > 0).map((f) => ({ ad: f.ad, d: c.q(f.pts), uz: c.d(...f.m) })).sort((a2, b) => b.uz - a2.uz) };
};
