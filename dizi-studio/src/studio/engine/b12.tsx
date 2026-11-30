/* =====================================================================================
 * 7/24 Bölüm 11 · parça 1: "b12_acil": Ece'nin çığlığı -> anne paniği -> Ece baygın -> 112 -> ambulans.
 *  görünümler: salon (Ev724Salon; anne çay içer, bardağı çarpar, koşar), oda (Ece'nin odası, b11ev OdaGorunum yeniden),
 *   telefon (ekran yakın: 1-1-2 tuşlanır, aranıyor), ambDis (gece sokağı, geçen ambulans, çakarlar), ambIc (ambulans içi: sedye,
 *   oksijen maskesi, monitör, serum, sağlıkçı, anne)
 *  karakterler: kar {görünüm: {ece, anne, saglikci}}; ece için yat [[t, derece, ox, oy]] (ayak noktası etrafında yatırma)
 * ===================================================================================== */
import React from "react";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import { karakter, type KarCiz } from "./Inserts16";
import { Ev724SalonBG, Ev724SalonFG } from "../sets/ev724";
import { sstep } from "./bocek";
import { OdaGorunum } from "./b11ev";
import { El } from "./Inserts13";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Prm = Record<string, any>;
type KF = number[][];
const prm = (text?: string[]): Prm => { try { return text?.[0] ? JSON.parse(text[0]) : {}; } catch { return {}; } };
const kf = (k: KF | undefined, t: number, def: number[]): number[] => {
  if (!k || !k.length) return def;
  if (t <= k[0][0]) return k[0].slice(1);
  for (let i = 0; i < k.length - 1; i++) { const a = k[i], b = k[i + 1]; if (t < b[0]) { const u = sstep(a[0], b[0], t); return a.slice(1).map((v, j) => v + (b[j + 1] - v) * u); } }
  return k[k.length - 1].slice(1);
};
const kf1 = (k: KF | undefined, t: number, d: number) => kf(k, t, [d])[0];
const basamak = <T,>(k: [number, T][] | undefined, t: number, def: T): T => { let v = def; for (const [a, x] of k ?? []) if (t >= a) v = x; return v; };
const O = "#2b1d1a";
const camT = (cx: number, cy: number, z: number, sx = 0, sy = 0, r = 0) => `translate(${540 + sx}px, ${960 + sy}px) rotate(${r}deg) scale(${z}) translate(${-cx}px, ${-cy}px)`;
const SVG: React.FC<{ children: React.ReactNode; blend?: React.CSSProperties["mixBlendMode"] }> = ({ children, blend }) => (
  <svg viewBox="-600 -400 2280 2720" width={2280} height={2720} style={{ position: "absolute", left: -600, top: -400, overflow: "visible", pointerEvents: "none", mixBlendMode: blend }}>{children}</svg>
);
const kar = (k: KarCiz | null) => (k ? <>{k.govde}{k.on}</> : null);

/** yatırılmış karakter: ayak noktası (x,y) etrafında döndürülür (örn. -90 = baş solda, sırtüstü yerde) */
const Yatir: React.FC<{ k: KarCiz | null; q: Prm; tg: number }> = ({ k, q, tg }) => {
  if (!k) return null;
  const [x, y] = kf(q.yer, tg, [540, 1700, 1000]);
  const [d] = kf(q.yat, tg, [0]);
  return <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: `${x}px ${y}px`, transform: `rotate(${d}deg)` }}>{kar(k)}</div>;
};

/* ------------------------------------------------------------------ SALON: çay, panik, koşu */
const Salon: React.FC<{ p: Prm; tg: number; f: number; anne: KarCiz | null }> = ({ p, tg, f, anne }) => {
  const dev = p.cayDevir as number | undefined;            // bardağın masaya çarpıp devrildiği an
  const u = dev !== undefined && tg >= dev ? Math.min(1, (tg - dev) / 0.25) : 0;
  const yay = dev !== undefined && tg >= dev ? Math.min(1, (tg - dev) / 1.6) : 0;
  const sand = kf1(p.anneSandalye, tg, 0);
  return (
    <>
      <SVG><Ev724SalonBG frame={f} odaKapi={kf1(p.salonKapi, tg, 0)} />
        {[[730, sand], [450, 0]].map(([x, dx], i) => (
          <g key={i} transform={`translate(${x + dx} -120) rotate(${i === 0 ? sand * 0.12 : 0} 0 1560)`}>
            <path d="M -120 1560 L -110 1140 Q 0 1110 110 1140 L 120 1560" fill="none" stroke="#7a5034" strokeWidth={26} strokeLinejoin="round" />
            {[1220, 1300].map((y) => <path key={y} d={`M -112 ${y} Q 0 ${y - 22} 112 ${y}`} stroke="#7a5034" strokeWidth={16} fill="none" />)}
          </g>
        ))}
      </SVG>
      {anne ? anne.govde : null}
      {anne ? anne.on : null}
      <SVG>
        <Ev724SalonFG frame={f} tabak2 zeytin={0} tabak1 />
        {/* Ece'nin boş tabağı / annenin çorbası */}
        {[[450, 1590], [730, 1590]].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <path d="M -76 -6 Q -70 40 0 44 Q 70 40 76 -6 Z" fill="#f4f0e8" stroke={O} strokeWidth={4} />
            <ellipse cx={0} cy={-6} rx={76} ry={16} fill={i ? "#e88a3a" : "#f0ebe0"} stroke={O} strokeWidth={4} />
          </g>
        ))}
        {/* devrilen çay bardağı + örtüye yayılan çay */}
        {dev !== undefined && tg >= dev ? (
          <g>
            <ellipse cx={640} cy={1600} rx={20 + 110 * yay} ry={8 + 26 * yay} fill="#9a3a14" opacity={0.55} />
            <ellipse cx={640} cy={1600} rx={10 + 70 * yay} ry={5 + 16 * yay} fill="#c05a26" opacity={0.45} />
            <g transform={`translate(${600 + 30 * u} ${1590 - 10 * Math.sin(u * Math.PI)}) rotate(${-90 * u})`}>
              <path d="M -14 -62 Q -20 -40 -10 -26 Q -18 -10 -12 6 L 12 6 Q 18 -10 10 -26 Q 20 -40 14 -62 Z" fill="#f2e8e0" fillOpacity={0.55} stroke="#d8ccc0" strokeWidth={3} />
            </g>
            {u < 1 ? [0, 1, 2, 3, 4].map((i) => <circle key={i} cx={640 + (i - 2) * 30 * u * 2} cy={1560 - 60 * Math.sin(u * Math.PI) - i * 6} r={6} fill="#b8401c" opacity={1 - u} />) : null}
          </g>
        ) : null}
      </SVG>
    </>
  );
};

/* ------------------------------------------------------------------ TELEFON: ekran yakın, 1-1-2, aranıyor */
const Telefon: React.FC<{ p: Prm; tg: number; f: number }> = ({ p, tg, f }) => {
  const [t1, t2, t3, tAra] = (p.tuslar ?? [99, 99, 99, 99]) as number[];
  const yazi = (tg >= t3 ? "112" : tg >= t2 ? "11" : tg >= t1 ? "1" : "");
  const basili = (tt: number) => tg >= tt && tg < tt + 0.18;
  const ar = tg >= tAra;
  const tit = 3 * Math.sin(f * 1.9) + 2 * Math.sin(f * 3.7);
  const tuslar = [["1", ""], ["2", "ABC"], ["3", "DEF"], ["4", "GHI"], ["5", "JKL"], ["6", "MNO"], ["7", "PQRS"], ["8", "TUV"], ["9", "WXYZ"], ["*", ""], ["0", "+"], ["#", ""]];
  // başparmak: basılan tuşa gider (1 -> 1 -> 2 -> yeşil arama)
  const [bx, by] = kf([[0, 900, 1900], [t1 - 0.25, 300, 930], [t1 + 0.15, 300, 930], [t2 - 0.1, 300, 930], [t2 + 0.15, 300, 930], [t3 - 0.12, 540, 930], [t3 + 0.15, 540, 930], [tAra - 0.15, 540, 1730], [tAra + 0.3, 540, 1730], [tAra + 0.8, 900, 2100]], tg, [900, 1900]);
  return (
    <SVG>
      <rect x={-600} y={-400} width={2280} height={2720} fill="#2a2430" />
      <circle cx={540} cy={900} r={900} fill="#5a4a62" opacity={0.35} />
      <g transform={`translate(${tit} ${tit * 0.6})`}>
        {/* el (telefonu tutan) */}
        <path d="M 80 1500 Q 40 1900 140 2400 L 980 2400 Q 1060 1900 1000 1500 Z" fill="#e8b890" stroke={O} strokeWidth={8} />
        {/* telefon */}
        <rect x={120} y={260} width={840} height={1620} rx={90} fill="#121418" stroke="#3a3e48" strokeWidth={10} />
        <rect x={160} y={330} width={760} height={1480} rx={50} fill={ar ? "#14301e" : "#0e1016"} />
        <text x={540} y={560} textAnchor="middle" fontFamily="Arial" fontWeight={300} fontSize={130} fill="#ffffff" letterSpacing={20}>{ar ? "112" : yazi}</text>
        {ar ? (
          <g>
            <text x={540} y={680} textAnchor="middle" fontFamily="Arial" fontWeight={700} fontSize={56} fill="#ff5a4a">ACİL ÇAĞRI</text>
            <text x={540} y={760} textAnchor="middle" fontFamily="Arial" fontSize={46} fill="#c8d8c8">{Math.floor((tg - tAra) * 2) % 4 === 0 ? "aranıyor" : Math.floor((tg - tAra) * 2) % 4 === 1 ? "aranıyor." : Math.floor((tg - tAra) * 2) % 4 === 2 ? "aranıyor.." : "aranıyor..."}</text>
            {[0, 1, 2].map((i) => { const k = ((tg - tAra) * 0.8 + i / 3) % 1; return <circle key={i} cx={540} cy={1180} r={120 + 220 * k} fill="none" stroke="#5ad07a" strokeWidth={6} opacity={0.6 * (1 - k)} />; })}
            <circle cx={540} cy={1180} r={120} fill="#2a8a4a" />
            <text x={540} y={1215} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={90} fill="#ffffff">112</text>
            <circle cx={540} cy={1640} r={90} fill="#e03a30" />
            <path d="M 490 1640 Q 540 1600 590 1640" stroke="#fff" strokeWidth={16} fill="none" strokeLinecap="round" transform="rotate(135 540 1640)" />
          </g>
        ) : (
          <g>
            {tuslar.map(([n, h], i) => { const [x, y] = [300 + (i % 3) * 240, 930 + Math.floor(i / 3) * 200]; const bas = (n === "1" && (basili(t1) || basili(t2))) || (n === "2" && basili(t3)); return (
              <g key={i}><circle cx={x} cy={y} r={86} fill={bas ? "#8a8e98" : "#2e3038"} /><text x={x} y={y + 14} textAnchor="middle" fontFamily="Arial" fontWeight={400} fontSize={70} fill="#ffffff">{n}</text>{h ? <text x={x} y={y + 52} textAnchor="middle" fontFamily="Arial" fontSize={22} fill="#a8acb4" letterSpacing={4}>{h}</text> : null}</g>
            ); })}
            <circle cx={540} cy={1730} r={92} fill="#2ab04a" />
            <path d="M 500 1715 Q 540 1690 580 1715" stroke="#fff" strokeWidth={16} fill="none" strokeLinecap="round" transform="rotate(-20 540 1730)" />
          </g>
        )}
        {/* başparmak (titreyerek tuşa basar) */}
        <g transform={`translate(${bx} ${by + 40}) rotate(-25)`}>
          <path d="M -70 0 Q -80 -90 0 -100 Q 80 -90 70 0 L 110 700 L -110 700 Z" fill="#e8b890" stroke={O} strokeWidth={8} />
          <path d="M -44 -50 Q -42 -84 0 -88 Q 42 -84 44 -50 Q 42 0 0 6 Q -42 0 -44 -50 Z" fill="#f4d4c0" stroke={O} strokeWidth={5} />
        </g>
      </g>
      <rect x={-600} y={-400} width={2280} height={2720} fill="#000" opacity={0.0} />
    </SVG>
  );
};

/* ------------------------------------------------------------------ AMBULANS DIŞ: gece sokağı, ıslak asfalt, geçen ambulans, çakarlar */
const AmbDis: React.FC<{ p: Prm; tg: number; f: number }> = ({ p, tg, f }) => {
  const [ax] = kf(p.ambX, tg, [540]);
  const kirmizi = Math.floor(f / 5) % 2 === 0;
  const kay = (tg * 900) % 2400;   // arka plan akışı (kamera ambulansla birlikte kayar)
  const binalar = [0, 1, 2, 3, 4, 5, 6, 7];
  return (
    <SVG>
      <defs><radialGradient id="b12kir"><stop offset="0" stopColor="#ff3030" stopOpacity={0.55} /><stop offset="1" stopColor="#ff3030" stopOpacity={0} /></radialGradient>
        <radialGradient id="b12mav"><stop offset="0" stopColor="#3070ff" stopOpacity={0.55} /><stop offset="1" stopColor="#3070ff" stopOpacity={0} /></radialGradient>
        <linearGradient id="b12far" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff2c8" stopOpacity={0.35} /><stop offset="1" stopColor="#fff2c8" stopOpacity={0} /></linearGradient>
        <linearGradient id="b12gok" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#060a18" /><stop offset="1" stopColor="#1a2238" /></linearGradient></defs>
      <rect x={-600} y={-400} width={2280} height={2720} fill="url(#b12gok)" />
      {/* binalar (parallaks) + ışıklı pencereler */}
      {binalar.map((i) => {
        const x = ((i * 380 - kay * 0.5) % 3040 + 3040) % 3040 - 900, h = 700 + (i * 137) % 400;
        return (
          <g key={i}>
            <rect x={x} y={1180 - h} width={340} height={h} fill="#141a2a" />
            {new Array(12).fill(0).map((_, j) => <rect key={j} x={x + 30 + (j % 3) * 100} y={1180 - h + 60 + Math.floor(j / 3) * 140} width={50} height={70} fill={random(`w${i}${j}`) > 0.45 ? "#f2c870" : "#20283a"} opacity={0.85} />)}
            {/* çakar ışığı binaya vurur (kırmızı/mavi) */}
            <rect x={x} y={1180 - h} width={340} height={h} fill={kirmizi ? "#ff2a2a" : "#2a5aff"} opacity={0.12 * Math.max(0, 1 - Math.abs(x + 170 - ax) / 700)} />
          </g>
        );
      })}
      {/* kaldırım + ıslak asfalt */}
      <rect x={-600} y={1180} width={2280} height={90} fill="#2a2e38" />
      <rect x={-600} y={1270} width={2280} height={1100} fill="#10141c" />
      {[0, 1, 2, 3, 4, 5].map((i) => { const x = ((i * 520 - kay) % 3120 + 3120) % 3120 - 900; return <rect key={i} x={x} y={1640} width={240} height={14} fill="#d8d4c4" opacity={0.6} />; })}
      {/* asfaltta çakar yansımaları */}
      <ellipse cx={ax} cy={1560} rx={520} ry={70} fill={kirmizi ? "url(#b12kir)" : "url(#b12mav)"} />
      <ellipse cx={ax - 140} cy={1740} rx={120} ry={260} fill={kirmizi ? "url(#b12kir)" : "url(#b12mav)"} opacity={0.6} />
      {/* sokak lambaları */}
      {[0, 1, 2].map((i) => { const x = ((i * 900 - kay * 0.8) % 2700 + 2700) % 2700 - 700; return <g key={`l${i}`}><rect x={x} y={760} width={14} height={430} fill="#2a2e38" /><circle cx={x + 7} cy={760} r={22} fill="#ffd890" /><ellipse cx={x + 7} cy={1500} rx={60} ry={300} fill="#ffd890" opacity={0.08} /></g>; })}
      {/* AMBULANS (yan): beyaz gövde, kırmızı şerit, AMBULANS / 112 ACİL, tepe lambası */}
      <g transform={`translate(${ax} 1330) scale(1.22)`}>
        <ellipse cx={0} cy={110} rx={460} ry={30} fill="#000" opacity={0.5} />
        <path d="M -420 100 L -420 -230 Q -420 -260 -390 -260 L 200 -260 L 300 -160 L 410 -110 Q 440 -96 440 -60 L 440 100 Z" fill="#f4f4f0" stroke={O} strokeWidth={8} />
        <path d="M 210 -248 L 290 -164 L 400 -116 L 400 -150 L 290 -196 L 220 -248 Z" fill="#2a3446" />
        <rect x={-420} y={-60} width={860} height={44} fill="#d8282a" />
        <rect x={-420} y={-16} width={860} height={14} fill="#f2c820" />
        <text x={-90} y={-104} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={66} fill="#d8282a">AMBULANS</text>
        <text x={-90} y={64} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={48} fill="#1a4ac8">112 ACİL</text>
        <rect x={-390} y={-244} width={130} height={58} rx={8} fill="#2a3446" />
        {[-250, 270].map((x) => <g key={x} transform={`translate(${x} 100)`}><circle r={70} fill="#1a1a1a" stroke={O} strokeWidth={6} /><circle r={30} fill="#8a8a90" /><g transform={`rotate(${tg * 900})`}>{[0, 72, 144, 216, 288].map((a) => <rect key={a} x={-4} y={-28} width={8} height={18} fill="#4a4a50" transform={`rotate(${a})`} />)}</g></g>)}
        {/* tepe lambası + ışık hüzmeleri */}
        <rect x={-260} y={-292} width={220} height={34} rx={10} fill="#3a3a40" />
        <rect x={-256} y={-290} width={104} height={30} rx={8} fill={kirmizi ? "#ff3030" : "#5a1010"} />
        <rect x={-148} y={-290} width={104} height={30} rx={8} fill={kirmizi ? "#10205a" : "#3070ff"} />
        <circle cx={kirmizi ? -204 : -96} cy={-275} r={240} fill={kirmizi ? "url(#b12kir)" : "url(#b12mav)"} />
        <circle cx={kirmizi ? -204 : -96} cy={-275} r={40} fill="#ffffff" opacity={0.55} />
        {/* ön far hüzmesi (yumuşak) */}
        <path d="M 440 -40 L 1100 -170 L 1100 170 Z" fill="url(#b12far)" />
      </g>
      {/* yolda hız çizgileri (nadiren, burada hız için) */}
      {[0, 1, 2].map((i) => <path key={`h${i}`} d={`M ${((i * 640 - kay * 1.6) % 1920 + 1920) % 1920 - 400} ${1460 + i * 40} h 260`} stroke="#ffffff" strokeWidth={3} opacity={0.18} />)}
    </SVG>
  );
};

/* ------------------------------------------------------------------ AMBULANS İÇ: sedye, monitör, serum, dolaplar, camdan çakar */
const AmbIc: React.FC<{ p: Prm; tg: number; f: number; ece: KarCiz | null; anne: KarCiz | null; sag: KarCiz | null; K: Prm }> = ({ tg, f, ece, anne, sag, K }) => {
  const kirmizi = Math.floor(f / 5) % 2 === 0;
  const sal = 6 * Math.sin(tg * 1.3) + 3 * Math.sin(tg * 2.9);
  // EKG çizgisi (sağdan sola akar; ~1 sn'de bir atım)
  const ekg = (() => { const pts: string[] = []; for (let i = 0; i <= 60; i++) { const x = i * 7; const ph = ((tg * 1.0 - i / 60) % 1 + 1) % 1; const y = ph < 0.04 ? -40 * Math.sin(ph / 0.04 * Math.PI) : ph < 0.07 ? 18 * Math.sin((ph - 0.04) / 0.03 * Math.PI) : 0; pts.push(`${x},${y.toFixed(1)}`); } return pts.join(" "); })();
  return (
    <>
      <SVG>
        <rect x={-600} y={-400} width={2280} height={2720} fill="#c8d0d4" />
        {/* tavan + floresan */}
        <rect x={-600} y={-400} width={2280} height={560} fill="#dce2e6" />
        <rect x={140} y={60} width={800} height={50} rx={10} fill="#ffffff" />
        <rect x={100} y={40} width={880} height={110} fill="#ffffff" opacity={0.25} />
        {/* üst dolaplar (malzeme), etiketler */}
        {[0, 1, 2, 3].map((i) => <g key={i}><rect x={-60 + i * 300} y={200} width={280} height={220} rx={10} fill="#e8ecee" stroke="#8a9298" strokeWidth={5} /><rect x={-40 + i * 300} y={300} width={240} height={10} fill="#b8c0c4" /><text x={80 + i * 300} y={270} textAnchor="middle" fontFamily="Arial" fontWeight={700} fontSize={26} fill="#3a4a5a">{["SARGI", "SERUM", "ENJEKTÖR", "MASKE"][i]}</text></g>)}
        {/* arka camlar: geçen sokak lambaları + çakar */}
        <rect x={700} y={470} width={380} height={300} rx={20} fill="#0a1020" stroke="#8a9298" strokeWidth={8} />
        {[0, 1].map((i) => { const x = 700 + (((tg * 500 + i * 200) % 420)); return <ellipse key={i} cx={x} cy={560 + i * 60} rx={60} ry={14} fill="#ffd890" opacity={0.7} />; })}
        <rect x={700} y={470} width={380} height={300} rx={20} fill={kirmizi ? "#ff2a2a" : "#2a5aff"} opacity={0.18} />
        {/* monitör (duvarda): EKG, nabız, SpO2 */}
        <g transform="translate(40 470)">
          <rect x={0} y={0} width={460} height={300} rx={18} fill="#1a1e24" stroke="#4a5058" strokeWidth={8} />
          <rect x={16} y={16} width={428} height={268} rx={8} fill="#04140c" />
          <polyline points={ekg} transform="translate(26 120)" fill="none" stroke="#4aff7a" strokeWidth={4} />
          <text x={340} y={210} fontFamily="Arial" fontWeight={900} fontSize={64} fill="#4aff7a">{58 + Math.floor((tg * 3) % 4)}</text>
          <text x={340} y={240} fontFamily="Arial" fontSize={20} fill="#4aff7a">NABIZ</text>
          <text x={40} y={260} fontFamily="Arial" fontWeight={900} fontSize={40} fill="#5ac8ff">SpO2 9{1 + Math.floor((tg * 0.7) % 3)}%</text>
          <circle cx={420} cy={36} r={10} fill="#ff3a3a" opacity={((tg * 1.0) % 1) < 0.12 ? 1 : 0.2} />
        </g>
        {/* monitörün yeşil ışığı ortama */}
        <ellipse cx={270} cy={800} rx={420} ry={360} fill="#4aff7a" opacity={0.06} />
        {/* serum askısı + torba (virajlarda sallanır) + hortum */}
        <path d="M 560 160 L 560 220" stroke="#8a9298" strokeWidth={8} />
        <g transform={`rotate(${sal} 560 220)`}>
          <path d="M 520 230 L 600 230 L 594 400 Q 560 420 526 400 Z" fill="#e8f4fa" fillOpacity={0.75} stroke="#8ab0c8" strokeWidth={4} />
          <rect x={530} y={300} width={60} height={60} fill="#c8e4f4" opacity={0.6} />
          <path d="M 560 410 Q 600 800 480 1240" stroke="#d8eaf2" strokeWidth={6} fill="none" opacity={0.9} />
        </g>
        {/* arka duvar alt: sedye rayı */}
        <rect x={-600} y={1180} width={2280} height={40} fill="#9aa2a8" />
      </SVG>
      {/* sağlıkçı (sedyenin arkasında, ayakta) ve anne (oturmuş) */}
      {sag ? kar(sag) : null}
      <SVG>
        {/* sedye: çarşaf, şilte, kenar demiri */}
        <rect x={-80} y={1330} width={1240} height={110} rx={30} fill="#f4f6f8" stroke="#8a9298" strokeWidth={6} />
        <rect x={-80} y={1440} width={1240} height={30} fill="#5a6268" />
        {/* sedyenin yan paneli + sabitleme kemeri (arka plandaki ayakları örter) */}
        <rect x={-80} y={1470} width={1240} height={200} fill="#aeb6bc" stroke="#7a8288" strokeWidth={5} />
        <rect x={-80} y={1470} width={1240} height={18} fill="#8a9298" />
        {[120, 520, 920].map((x) => <rect key={x} x={x} y={1500} width={90} height={150} rx={8} fill="#9aa2a8" stroke="#7a8288" strokeWidth={4} />)}
        <path d="M -40 1500 L -40 1640 M 1120 1500 L 1120 1640" stroke="#6a7278" strokeWidth={16} />
        <rect x={-80} y={1640} width={1240} height={16} fill="#5a6268" />
      </SVG>
      {/* Ece sedyede (yatırılmış) */}
      {K.ece ? <Yatir k={ece} q={K.ece} tg={tg} /> : null}
      <SVG>
        {/* battaniye (Ece'nin üstünde, gri) */}
        <path d="M 420 1300 Q 700 1260 1180 1290 L 1180 1440 Q 700 1450 420 1440 Z" fill="#8a96a8" stroke="#5a6478" strokeWidth={5} />
        {[0, 1, 2].map((i) => <path key={i} d={`M ${520 + i * 200} 1300 q 20 70 -10 140`} stroke="#6a7488" strokeWidth={5} fill="none" />)}
        <rect x={420} y={1290} width={760} height={24} fill="#a8b4c4" />
        {/* soğuk floresan + kenarlar */}
        {/* Ece'nin cansız eli battaniyenin üstünde (annenin tuttuğu el) */}
        {K.eceEl ? <El H={K.eceEl.slice(0, 2) as [number, number]} ang={K.eceEl[2] ?? 100} w={K.eceEl[3] ?? 54} ten="#f0c8a8" poz="acik" /> : null}
        <rect x={-600} y={-400} width={2280} height={2720} fill="#b8d8f0" opacity={0.06} />
      </SVG>
      {anne ? kar(anne) : null}
    </>
  );
};

/* ------------------------------------------------------------------ ana bileşen */
const B12Acil: React.FC<{ text?: string[] }> = ({ text }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = prm(text);
  const t0 = p.t0 ?? 0;
  const tg = f / fps + t0;
  const t0f = -Math.round(t0 * fps);
  const view = basamak<string>(p.kurgu, tg, "salon");
  const [cx, cy, z] = kf(p.cam?.[view], tg, [540, 960, 1]);
  const rol = kf1(p.roll?.[view], tg, 0);
  const tA = p.titre?.[view] ?? 1.5;
  const sars = kf1(p.sars, tg, 0);
  const sx = (tA + 30 * sars) * Math.sin(tg * 1.7 + (sars ? f * 1.3 : 0)), sy = (tA + 30 * sars) * Math.sin(tg * 1.3 + 1 + (sars ? f * 1.7 : 0));
  const K = (p.kar?.[view] ?? {}) as Prm;
  const ece = K.ece ? karakter(K.ece.id ?? "ece_badi_guzel", K.ece, tg, f, fps, t0f) : null;
  const gizli = (q?: Prm) => ((q?.gizle ?? []) as number[][]).some(([a, b]) => tg >= a && tg < b);
  const anne = K.anne && !gizli(K.anne) ? karakter(K.anne.id ?? "anne724", K.anne, tg, f, fps, t0f) : null;
  const sag = K.sag ? karakter("saglikci112", K.sag, tg, f, fps, t0f) : null;
  let sahne: React.ReactNode = null;
  if (view === "salon") sahne = <Salon p={p} tg={tg} f={f} anne={anne} />;
  else if (view === "oda") {
    // oda: Ece yerde (yatırılmış) + anne; ikisi de yatağın ÖNÜNDE (eceOnde)
    const birlesik: KarCiz = { govde: <>{anne ? anne.govde : null}{anne ? anne.on : null}{K.ece ? <Yatir k={ece} q={K.ece} tg={tg} /> : null}</>, on: null };
    sahne = <OdaGorunum p={{ ...p, eceOnde: [[-99, 999]] }} tg={tg} ece={birlesik} f={f} />;
  } else if (view === "telefon") sahne = <Telefon p={p} tg={tg} f={f} />;
  else if (view === "ambDis") sahne = <AmbDis p={p} tg={tg} f={f} />;
  else if (view === "ambIc") sahne = <AmbIc p={p} tg={tg} f={f} ece={ece} anne={anne} sag={sag} K={K} />;
  const soguk = kf1(p.soguk, tg, 0);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transformOrigin: "0 0", transform: camT(cx, cy, z, sx, sy, rol) }}>{sahne}</AbsoluteFill>
      {soguk > 0.01 && view === "oda" ? <AbsoluteFill style={{ backgroundColor: "#5a78b8", opacity: 0.35 * soguk, mixBlendMode: "multiply" }} /> : null}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 65% at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />
      {kf1(p.karart, tg, 0) > 0.01 ? <AbsoluteFill style={{ backgroundColor: "#000", opacity: kf1(p.karart, tg, 0) }} /> : null}
    </AbsoluteFill>
  );
};

export type Insert21Kind = "b12_acil";
export const INSERT21_KINDS: Insert21Kind[] = ["b12_acil"];
export const Insert21: React.FC<{ kind: Insert21Kind; dur: number; text?: string[] }> = ({ text }) => <B12Acil text={text} />;
