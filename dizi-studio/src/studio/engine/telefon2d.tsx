/* =====================================================================================
 * TELEFON (2D, özgün arayüz; bölümden bağımsız). B15'te (fps16) yazıldı, genelleştirildi.
 *
 *  <Telefon2D ekran t ad saat harf kay hop tus kir isik sure basili />   tasarım ölçüsü TEL_W x TEL_H (400x830)
 *     ekran: "gelen" (arayan + "kaydırarak aç", kay 0..1 sürgü) | "acik" (sayaç sure sn, hop: hoparlör açık, kir: kırmızı tuşa basış 0..1)
 *            | "tus" (tuş takımı, tus: yazılan, basili: o an basılan) | "bitti" ("Arama sonlandı") | "sonuk" (kapalı ekran)
 *     ad: arayan adı (ör. "Sabri Abi"), harf: avatar harfi (varsayılan adın ilk harfi), saat: kilit ekranı saati.
 *  dortgen(w,h,q)  tasarım dikdörtgenini (w x h) ekran dörtgenine q (4 köşe: sol-üst, sağ-üst, sağ-alt, sol-alt) oturtan CSS matrix3d (homografi).
 *  yerDortgen(P, cx, cz, rotDeg, ...)  zemindeki telefonun 4 köşesini izdüşürür (P = izdus(kam, W, H)); üst kenar dünya −z'ye.
 *  <YerdekiTelefon P x z rot ... />  3D zeminde yatan telefon: dörtgen + temas gölgesi + bulanıklık; ekranı kameraya göre doğru perspektifte.
 *
 * Kural (görüntü-kalite §telefon): ekran oyuncuya döner; bilgi (arayanın adı) yalnız insert ya da omuz üstünde okunur;
 * yatık telefonun ekranını yukarıdan gösteren plan (P1) ilk karede okunur büyüklükte olmalı (ad ≥ 54 px tasarım).
 * ===================================================================================== */
import React from "react";
import { AbsoluteFill } from "remotion";
import type { V2 } from "./anahtar";

export type Ekran = "gelen" | "acik" | "tus" | "bitti" | "sonuk";
export const TEL_W = 400, TEL_H = 830;   // tasarım ölçüsü (gövde)
const TW = TEL_W, TH = TEL_H;

/* homografi: tasarım dikdörtgeni -> ekran dörtgeni (CSS matrix3d) */
/* ---------------------------------------------------------------- homografi: tasarım dikdörtgeni -> ekran dörtgeni (CSS matrix3d) */
export const dortgen = (w: number, h: number, q: [V2, V2, V2, V2]) => {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
  let a, b, c, d, e, f, g, hh;
  if (Math.abs(sx) < 1e-9 && Math.abs(sy) < 1e-9) {
    a = x1 - x0; b = x2 - x1; c = x0; d = y1 - y0; e = y2 - y1; f = y0; g = 0; hh = 0;
  } else {
    const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2;
    const den = dx1 * dy2 - dx2 * dy1;
    g = (sx * dy2 - dx2 * sy) / den; hh = (dx1 * sy - sx * dy1) / den;
    a = x1 - x0 + g * x1; b = x3 - x0 + hh * x3; c = x0; d = y1 - y0 + g * y1; e = y3 - y0 + hh * y3; f = y0;
  }
  return `matrix3d(${a / w},${d / w},0,${g / w},${b / h},${e / h},0,${hh / h},0,0,1,0,${c},${f},0,1)`;
};

/** ekran tasarımı; t: sahne zamanı (sayaç, nabız), kay 0..1, hop: hoparlör açık mı, tus: tuşlanan, kir 0..1 kırmızı tuşa basış, isik: ekran parlaklığı */
export const Telefon2D: React.FC<{ ekran: Ekran; t: number; ad?: string; harf?: string; saat?: string; kay?: number; hop?: number; tus?: string; kir?: number; isik?: number; sure?: number; basili?: string }> = ({ ekran, t, ad = "", harf, saat = "", kay = 0, hop = 0, tus = "", kir = 0, isik = 1, sure = 0, basili }) => {
  const hf = harf ?? (ad ? ad[0].toLocaleUpperCase("tr") : "");
  const nabiz = 0.5 + 0.5 * Math.sin(t * 6);
  const sx = 22, sy = 22, sw = TW - 44, sh = TH - 44;
  const yazi = { fontFamily: "Inter, 'Helvetica Neue', Arial, sans-serif" };
  const dk = Math.floor(sure / 60), sn = Math.floor(sure % 60);
  const tusGrid = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];
  return (
    <svg width={TW} height={TH} viewBox={`0 0 ${TW} ${TH}`} style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="tel2dDuvar" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stopColor="#1d3550" /><stop offset="0.55" stopColor="#10192a" /><stop offset="1" stopColor="#090c14" /></linearGradient>
        <linearGradient id="tel2dCam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffffff" stopOpacity={0.13} /><stop offset="0.35" stopColor="#ffffff" stopOpacity={0.02} /><stop offset="1" stopColor="#ffffff" stopOpacity={0} /></linearGradient>
      </defs>
      {/* gövde: grafit çerçeve, ince metal kenar */}
      <rect x={0} y={0} width={TW} height={TH} rx={58} fill="#3b3f47" />
      <rect x={4} y={4} width={TW - 8} height={TH - 8} rx={54} fill="#0b0c0f" />
      <rect x={1.5} y={1.5} width={TW - 3} height={TH - 3} rx={57} fill="none" stroke="#8d939d" strokeWidth={2.5} opacity={0.7} />
      <rect x={TW - 2} y={190} width={5} height={70} rx={2} fill="#5a5f68" />
      <rect x={-3} y={160} width={5} height={44} rx={2} fill="#5a5f68" />
      <rect x={-3} y={220} width={5} height={44} rx={2} fill="#5a5f68" />
      {/* ekran */}
      <g opacity={ekran === "sonuk" ? 0 : isik}>
        <rect x={sx} y={sy} width={sw} height={sh} rx={38} fill="url(#tel2dDuvar)" />
        {ekran === "gelen" ? (
          <g style={yazi}>
            <text x={TW / 2} y={110} textAnchor="middle" fill="#cfd8e6" fontSize={22} fontWeight={600} opacity={0.85}>{saat ? `cep · ${saat}` : "cep"}</text>
            <circle cx={TW / 2} cy={232} r={64} fill="#3d5a7c" />
            <circle cx={TW / 2} cy={232} r={64 + 10 * nabiz} fill="none" stroke="#9cc3ff" strokeWidth={3} opacity={0.5 * (1 - nabiz)} />
            <text x={TW / 2} y={258} textAnchor="middle" fill="#ffffff" fontSize={70} fontWeight={700}>{hf}</text>
            <text x={TW / 2} y={378} textAnchor="middle" fill="#ffffff" fontSize={54} fontWeight={800}>{ad}</text>
            <text x={TW / 2} y={430} textAnchor="middle" fill="#cfe0ff" fontSize={34} fontWeight={600}>arıyor…</text>
            {/* kaydırarak aç */}
            <rect x={52} y={640} width={TW - 104} height={92} rx={46} fill="#ffffff" opacity={0.16} />
            <text x={TW / 2 + 30} y={697} textAnchor="middle" fill="#ffffff" fontSize={25} fontWeight={600} opacity={0.75 * (1 - kay)}>kaydırarak aç</text>
            <circle cx={98 + kay * (TW - 196)} cy={686} r={38} fill="#38c26a" />
            <path d={`M ${84 + kay * (TW - 196)} ${676} q 4 -10 10 -6 l 5 6 q 2 4 -2 7 q 6 10 14 14 q 3 -4 7 -2 l 6 5 q 4 6 -6 10 q -26 -4 -34 -34 z`} fill="#fff" />
          </g>
        ) : null}
        {ekran === "acik" ? (
          <g style={yazi}>
            <text x={TW / 2} y={150} textAnchor="middle" fill="#ffffff" fontSize={50} fontWeight={800}>{ad}</text>
            <text x={TW / 2} y={198} textAnchor="middle" fill="#9fe3b4" fontSize={32} fontWeight={600}>{`${String(dk).padStart(2, "0")}:${String(sn).padStart(2, "0")}`}</text>
            {[["sessiz", 0], ["tuşlar", 1], ["hoparlör", 2], ["ekle", 3], ["görüntü", 4], ["kişiler", 5]].map(([ad, i]) => {
              const cx = 92 + ((i as number) % 3) * 108, cy = 330 + Math.floor((i as number) / 3) * 150;
              const ak = ad === "hoparlör" ? hop : 0;
              return (
                <g key={ad as string}>
                  <circle cx={cx} cy={cy} r={42} fill={ak > 0.5 ? "#f4f6fa" : "#ffffff"} opacity={ak > 0.5 ? 0.95 : 0.16} />
                  {ad === "hoparlör" ? <path d={`M ${cx - 16} ${cy - 8} h 9 l 12 -11 v 38 l -12 -11 h -9 z M ${cx + 10} ${cy - 8} q 8 8 0 16 M ${cx + 15} ${cy - 14} q 14 14 0 28`} fill={ak > 0.5 ? "#10192a" : "#ffffff"} stroke={ak > 0.5 ? "#10192a" : "#ffffff"} strokeWidth={3} strokeLinecap="round" /> : <circle cx={cx} cy={cy} r={11} fill="#ffffff" opacity={0.8} />}
                  <text x={cx} y={cy + 72} textAnchor="middle" fill="#dfe6f0" fontSize={21} fontWeight={600}>{ad as string}</text>
                </g>
              );
            })}
            <circle cx={TW / 2} cy={690} r={44 * (1 - 0.08 * kir)} fill={kir > 0.5 ? "#c22a22" : "#e8453b"} />
            <path d={`M ${TW / 2 - 22} ${694} q 22 -18 44 0 l -2 8 l -10 -3 v -6 q -10 -4 -20 0 v 6 l -10 3 z`} fill="#fff" />
          </g>
        ) : null}
        {ekran === "tus" ? (
          <g style={yazi}>
            <text x={TW / 2} y={150} textAnchor="middle" fill="#ffffff" fontSize={78} fontWeight={700} letterSpacing={6}>{tus}</text>
            {tusGrid.map((d, i) => {
              const cx = 92 + (i % 3) * 108, cy = 250 + Math.floor(i / 3) * 104;
              const b = basili === d ? 1 : 0;
              return (
                <g key={d}>
                  <circle cx={cx} cy={cy} r={44} fill="#ffffff" opacity={0.15 + 0.5 * b} />
                  <text x={cx} y={cy + 16} textAnchor="middle" fill="#ffffff" fontSize={44} fontWeight={600}>{d}</text>
                </g>
              );
            })}
            <circle cx={TW / 2} cy={706} r={42} fill="#38c26a" />
          </g>
        ) : null}
        {ekran === "bitti" ? (
          <g style={yazi}>
            <text x={TW / 2} y={300} textAnchor="middle" fill="#ffffff" fontSize={44} fontWeight={800}>{ad}</text>
            <text x={TW / 2} y={350} textAnchor="middle" fill="#ff8a80" fontSize={30} fontWeight={600}>Arama sonlandı</text>
          </g>
        ) : null}
        <rect x={sx} y={sy} width={sw} height={sh} rx={38} fill="url(#tel2dCam)" />
      </g>
      {/* ön kamera adası */}
      <rect x={TW / 2 - 52} y={36} width={104} height={30} rx={15} fill="#000" />
      {/* cam yansıması (floresan paneli) */}
      <path d={`M ${sx + 30} ${sy} L ${sx + 150} ${sy} L ${sx + 40} ${sy + 260} L ${sx} ${sy + 200} Z`} fill="#fff6d8" opacity={0.06} />
    </svg>
  );
};

/** zemindeki telefonun ekran dörtgeni: dünya merkezi (cx, cz), dönüş (derece), yarı en/boy (m), kalınlık yüksekliği y (m) */
export const yerDortgen = (P: (p: [number, number, number]) => { s: V2; d: number }, cx: number, cz: number, rotDeg: number, yariEn = 0.0375, yariBoy = 0.078, y = 0.0095): [V2, V2, V2, V2] | null => {
  const r = (rotDeg * Math.PI) / 180;
  const k = (ux: number, uz: number): [number, number, number] => [cx + ux * Math.cos(r) + uz * Math.sin(r), y, cz - ux * Math.sin(r) + uz * Math.cos(r)];
  const q = [k(-yariEn, -yariBoy), k(yariEn, -yariBoy), k(yariEn, yariBoy), k(-yariEn, yariBoy)].map(P);
  if (q.some((v) => v.d < 0.05)) return null;
  return q.map((v) => v.s) as [V2, V2, V2, V2];
};

/** 3D zeminde yatan telefon (Sahne3D'nin üstüne 2D katman). Gölge rengi zemine göre (halı: koyu sarı-kahve). */
export const YerdekiTelefon: React.FC<{
  P: (p: [number, number, number]) => { s: V2; d: number }; W: number; H: number; x: number; z: number; rot: number;
  blur?: number; golge?: string; filtre?: string; children?: React.ReactNode;
} & Omit<React.ComponentProps<typeof Telefon2D>, "children">> = ({ P, W, H, x, z, rot, blur = 0, golge = "#2a2008", filtre = "", children, ...tp }) => {
  const q = yerDortgen(P, x, z, rot);
  if (!q) return null;
  return (
    <AbsoluteFill style={{ filter: `${filtre} blur(${blur.toFixed(2)}px)` }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <polygon points={q.map((v) => v.join(",")).join(" ")} fill={golge} opacity={0.55} style={{ filter: "blur(6px)" }} transform="translate(3 6)" />
      </svg>
      <div style={{ position: "absolute", left: 0, top: 0, width: TW, height: TH, transformOrigin: "0 0", transform: dortgen(TW, TH, q) }}>
        <Telefon2D {...tp} />
      </div>
      {children}
    </AbsoluteFill>
  );
};
