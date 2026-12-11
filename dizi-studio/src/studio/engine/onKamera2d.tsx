/* =====================================================================================
 * ÖN KAMERA (SELFIE) POV (GENEL; B18 P1): karakter telefonu kendine tutar, biz onun gözünden telefonu ve ekrandaki AYNALI canlı
 * görüntüsünü görürüz. Inserts18 b8_market görünümü "onKam" (aynı sahne saatiyle yan dünyasına kesilir).
 * p.onKam = {
 *   kar   : Inserts16 karakter alanları (id, yer [[t, x, y, boy]] EKRAN koordinatında (telefon yerel, 1080×1920 ızgara), duygu, konus, opucuk, goz, tilt, bak ...)
 *   tel   : [[t, cx, cy, ölçek, açı°]] telefonun ekrandaki merkezi/ölçeği/eğimi (yaklaşınca büyür; ölçek 1 = 600×1270 px gövde)
 *   titre : el titremesi px (varsayılan 3) · kol: kol/kolluk rengi · ten/golge: el teni · oje
 *   ekranIsik [[t, v]] ekran ışığının yüze vurması (0..1) · arka: "market" (bulanık arka plan türü) · ui: 1 (kamera arayüzü)
 * }
 * Hepsi kendi çizimimiz; eller engine/telefonEl (anatomik).
 * ===================================================================================== */
import React from "react";
import { AbsoluteFill, random } from "remotion";
import { karakter } from "./Inserts16";
import { TutanEl } from "./telefonEl";
import { kf, kf1, type Prm } from "./anahtar";

const PH = { x: 250, y: 300, w: 600, h: 1270, r: 84 };
const SVG: React.FC<{ children: React.ReactNode; filter?: string }> = ({ children, filter }) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", filter }}>{children}</svg>
);

/** market içi (bulanık): üstte floresan şeritleri, ortada renkli raf blokları, altta zemin; ön kamerada (ayna) ve gözden aynı dünya */
const MarketBulanik: React.FC<{ f: number; ters?: boolean; koyu?: number }> = ({ f, ters = false, koyu = 0 }) => (
  <g transform={ters ? "translate(1080 0) scale(-1 1)" : undefined}>
    <rect x={-600} y={-400} width={2280} height={2720} fill="#d9dcdc" />
    <path d="M -600 -400 L 1680 -400 L 1680 520 L -600 520 Z" fill="#c9ced2" />
    {[0, 1, 2].map((i) => <path key={i} d={`M ${-300 + i * 520} ${120 + i * 40} l 360 -30 l 0 34 l -360 30 Z`} fill="#ffffff" opacity={0.95 - 0.05 * (random(`okf${Math.floor(f / 3)}${i}`) > 0.97 ? 1 : 0)} />)}
    {[0, 1, 2, 3].map((r) => new Array(9).fill(0).map((_, c) => <rect key={`${r}${c}`} x={-120 + c * 150} y={600 + r * 190} width={120} height={140} fill={["#c83a3a", "#e8b83a", "#3a8ac8", "#5aa84a", "#e86a2a", "#8a5ac8"][(r * 4 + c) % 6]} opacity={0.6} />))}
    {[0, 1, 2, 3].map((r) => <rect key={`r${r}`} x={-600} y={740 + r * 190} width={2280} height={16} fill="#9aa2a8" opacity={0.7} />)}
    <rect x={-600} y={1380} width={2280} height={940} fill="#c2c7c4" />
    <rect x={-600} y={-400} width={2280} height={2720} fill="#0a1220" opacity={koyu} />
  </g>
);

export const OnKameraSahne: React.FC<{ p: Prm; tg: number; f: number; fps: number; t0f: number }> = ({ p, tg, f, fps, t0f }) => {
  const o = p.onKam as Prm;
  const [cx, cy, sc, aci] = kf(o.tel, tg, [550, 935, 1, -3]);
  const ti = (o.titre as number | undefined) ?? 3;
  const tx = ti * (Math.sin(f * 0.37) * 0.7 + Math.sin(f * 0.91 + 1) * 0.3), ty = ti * (Math.sin(f * 0.29 + 2) * 0.6 + Math.sin(f * 0.77) * 0.4);
  const kol = (o.kol as string | undefined) ?? "#2e3a48";
  const k = karakter((o.kar as Prm).id ?? "ece724", o.kar as Prm, tg, f, fps, t0f);
  const isik = kf1(o.ekranIsik, tg, 0.5);
  const T = `translate(${(cx - 550 + tx).toFixed(1)}px, ${(cy - 935 + ty).toFixed(1)}px) rotate(${aci.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
  const ic = `inset(${PH.y + 14}px ${1080 - PH.x - PH.w + 14}px ${1920 - PH.y - PH.h + 14}px ${PH.x + 14}px round ${PH.r - 14}px)`;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* gözden: telefonun ardında bulanık market (alan derinliği) */}
      <SVG filter="blur(16px)"><MarketBulanik f={f} koyu={0.06} /></SVG>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: T, transformOrigin: "550px 935px" }}>
        <SVG>
          <TutanEl ph={PH} u={430} kol={kol} katman="arka" id="okm" ten={o.ten} golge={o.golge} oje={o.oje} kolAci={(o.kolAci as number | undefined) ?? 112} />
          <rect x={PH.x - 6} y={PH.y - 6} width={PH.w + 12} height={PH.h + 12} rx={PH.r + 6} fill="#c8ccd2" />
          <rect x={PH.x} y={PH.y} width={PH.w} height={PH.h} rx={PH.r} fill="#0b0c10" stroke="#2a2c32" strokeWidth={4} />
        </SVG>
        {/* ekran: ön kamera görüntüsü (AYNA): arka duvar + karakter */}
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, clipPath: ic }}>
          <SVG filter="blur(5px)"><MarketBulanik f={f} ters /></SVG>
          <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: "scaleX(-1)", transformOrigin: "550px 935px" }}>
            {k ? <>{k.govde}{k.on}</> : null}
          </div>
          {/* ekran ışığı yüze (ön kamera "parlatma"), hafif aşırı pozlama */}
          <AbsoluteFill style={{ background: `radial-gradient(ellipse 42% 26% at 50.9% 40%, rgba(255,250,244,${(0.16 * isik).toFixed(3)}) 0%, rgba(255,250,244,0) 100%)` }} />
        </div>
        <SVG>
          {/* kamera arayüzü: kip yazıları, deklanşör, galeri, çevirme; üstte kamera adası */}
          {o.ui === 0 ? null : (
            <g>
              <rect x={PH.x + 14} y={PH.y + PH.h - 250} width={PH.w - 28} height={236} rx={30} fill="#000" opacity={0.42} />
              <text x={550} y={PH.y + PH.h - 200} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={700} fontSize={22} fill="#ffffff" opacity={0.7} letterSpacing={2}>VİDEO     <tspan fill="#ffd84a" opacity={1}>FOTOĞRAF</tspan>     PORTRE</text>
              <circle cx={550} cy={PH.y + PH.h - 100} r={54} fill="none" stroke="#ffffff" strokeWidth={8} />
              <circle cx={550} cy={PH.y + PH.h - 100} r={42} fill="#ffffff" />
              <rect x={PH.x + 70} y={PH.y + PH.h - 138} width={72} height={72} rx={14} fill="#8a6a5a" stroke="#ffffff" strokeWidth={3} />
              <circle cx={PH.x + PH.w - 106} cy={PH.y + PH.h - 102} r={36} fill="#ffffff" opacity={0.25} />
              <path d={`M ${PH.x + PH.w - 124} ${PH.y + PH.h - 108} a 18 18 0 0 1 32 -6 M ${PH.x + PH.w - 88} ${PH.y + PH.h - 96} a 18 18 0 0 1 -32 6`} stroke="#ffffff" strokeWidth={4} fill="none" />
            </g>
          )}
          <rect x={550 - 62} y={PH.y + 22} width={124} height={36} rx={18} fill="#000" />
          {/* cam parıltısı */}
          <path d={`M ${PH.x + 40} ${PH.y + 70} L ${PH.x + 200} ${PH.y + 70} L ${PH.x + 40} ${PH.y + 520} Z`} fill="#ffffff" opacity={0.05} />
          <TutanEl ph={PH} u={430} kol={kol} katman="on" id="okm" ten={o.ten} golge={o.golge} oje={o.oje} kolAci={(o.kolAci as number | undefined) ?? 112} />
        </SVG>
      </div>
    </AbsoluteFill>
  );
};
