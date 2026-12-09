/* =====================================================================================
 * KISA VİDEO AKIŞI (2D, GENEL; B17 "Kaydırma"): telefon ekranında dikey kaydırılan videolar + arayüz (özgün, markasız).
 *  <AkisEkran w h t f a />  ekran içi (0,0)-(w,h). a = {
 *     kay [[T, sıra]] (kesirli: 1.3 = 1. videodan 2.'ye %30 kaydı), videolar [{ tur: "araba"|"villa"|"koridor"|"dans", ad, yazi, fiyat?, renk?, begeni? }],
 *     koridor { yak [[T,0..1]] (kız yaklaşır), cam [[T,0|1]] (kız camda), catlak [[T,0..1]] },
 *     menu [[T,0..1]] (uzun basış menüsü), sec [[T,0|1]] ("İlgilenmiyorum" seçildi), bildirim [[T,0..1]] }
 *  Video türleri (B17 v4, genel): "kuyu" (dikey VHS: sisli çayır + taş kuyu, kuyu kızı kesik kesik yaklaşır; v.yak [[T,0..1]], v.egik [[T,°]],
 *     v.don [[T,0|1]] (kız donar, saç durur), v.bozul [[T,0..1]] ek bozulma) · "halka" (yatay eski kayıt: siyah bant + halka, gren) ·
 *     "cocuk" (gün batımı balkonunda rig karakter; v.kim (cast id), v.goz [[T,0|1]] göz kırpma, v.egik)
 *  <AkisCatlak w h c />  camdaki örümcek ağı çatlağı (ekranın üstünde, kırpmasız)
 * ===================================================================================== */
import React from "react";
import { random } from "remotion";
import { KuyuKiz, KuyuBacak } from "./kuyukiz2d";
import { HalkaYayin } from "./halka2d";
import { Character } from "../rig/Character";
import { castById } from "../cast";
import { kf1, type Prm } from "./anahtar";

const SANS = "Inter, 'Helvetica Neue', Arial, sans-serif";
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sst = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };

type Video = { tur: string; ad?: string; yazi?: string; fiyat?: string; renk?: string; begeni?: string };

const Araba: React.FC<{ w: number; h: number; t: number; renk: string; fiyat?: string; alarm?: number }> = ({ w, h, t, renk, fiyat, alarm = 0 }) => {
  const kx = Math.sin(t * 0.6) * 10 + (alarm > 0.5 ? Math.sin(t * 40) * 3 : 0);
  const yan = alarm > 0.5 && Math.floor(t * 4) % 2 === 0;
  return (
    <g>
      <defs>
        <linearGradient id={`arG${renk}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a1c24" /><stop offset="0.55" stopColor="#3a3e4a" /><stop offset="1" stopColor="#0c0d10" /></linearGradient>
        <linearGradient id={`arB${renk}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" stopOpacity={0.55} /><stop offset="0.35" stopColor={renk} stopOpacity={1} /><stop offset="1" stopColor="#000" stopOpacity={0.6} /></linearGradient>
      </defs>
      <rect width={w} height={h} fill={`url(#arG${renk})`} />
      {/* showroom ışıkları */}
      {[0, 1, 2, 3].map((i) => <rect key={i} x={40 + i * 140} y={80} width={90} height={14} rx={7} fill="#fff" opacity={0.6} />)}
      <ellipse cx={w / 2} cy={h * 0.66} rx={w * 0.62} ry={40} fill="#000" opacity={0.5} />
      <g transform={`translate(${w / 2 + kx} ${h * 0.6})`}>
        {/* alçak spor araba yan görünüş */}
        <path d="M -270 30 Q -270 -10 -230 -20 L -120 -40 Q -60 -95 40 -95 Q 120 -92 180 -45 L 250 -30 Q 285 -20 285 20 L 285 40 L -270 40 Z" fill={`url(#arB${renk})`} stroke="#000" strokeWidth={4} />
        <path d="M -100 -42 Q -50 -85 30 -86 Q 100 -84 150 -45 Z" fill="#141820" stroke="#000" strokeWidth={3} />
        <path d="M -80 -46 Q -40 -78 20 -80" stroke="#ffffff" strokeWidth={4} opacity={0.35} fill="none" />
        <path d="M -250 -8 L 270 -14" stroke="#fff" strokeWidth={3} opacity={0.5} />
        {[-170, 175].map((x) => <g key={x}><circle cx={x} cy={38} r={50} fill="#0c0c0e" stroke="#000" strokeWidth={4} /><circle cx={x} cy={38} r={30} fill="#9aa0aa" /><circle cx={x} cy={38} r={8} fill="#333" />
          {[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M ${x} 38 L ${x + 28 * Math.cos(k * 1.256 + t * 3)} ${38 + 28 * Math.sin(k * 1.256 + t * 3)}`} stroke="#555" strokeWidth={5} />)}</g>)}
        <rect x={262} y={-20} width={20} height={9} rx={3} fill={yan ? "#ffb020" : "#fff6c8"} />
        <rect x={-268} y={-16} width={14} height={9} rx={3} fill={yan ? "#ffb020" : "#8a1010"} />
        {yan ? <g><circle cx={272} cy={-16} r={46} fill="#ffb020" opacity={0.35} /><circle cx={-262} cy={-12} r={40} fill="#ffb020" opacity={0.3} /></g> : null}
      </g>
      {fiyat ? <g><rect x={30} y={h * 0.27} width={w - 60} height={92} rx={18} fill="#000" opacity={0.55} /><text x={w / 2} y={h * 0.27 + 64} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={54} fill="#ffe14a">{fiyat}</text></g> : null}
    </g>
  );
};

const Villa: React.FC<{ w: number; h: number; t: number }> = ({ w, h, t }) => (
  <g>
    <defs><linearGradient id="vlG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff9a5a" /><stop offset="0.5" stopColor="#ffd08a" /><stop offset="1" stopColor="#ffe8b8" /></linearGradient></defs>
    <rect width={w} height={h} fill="url(#vlG)" />
    <circle cx={w * 0.72} cy={h * 0.3} r={60} fill="#fff2c0" opacity={0.9} />
    <rect x={40} y={h * 0.38} width={w - 80} height={h * 0.22} fill="#f4f0e8" stroke="#6a5a4a" strokeWidth={4} />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={70 + i * 120} y={h * 0.42} width={90} height={h * 0.15} fill="#8ac8e8" stroke="#4a5a6a" strokeWidth={3} />)}
    <rect x={20} y={h * 0.36} width={w - 40} height={18} fill="#d8d0c0" />
    <rect x={0} y={h * 0.6} width={w} height={h * 0.4} fill="#d8c8a8" />
    <path d={`M 30 ${h * 0.66} L ${w - 30} ${h * 0.66} L ${w - 10} ${h * 0.86} L 10 ${h * 0.86} Z`} fill="#3ac8e8" stroke="#2a8aa8" strokeWidth={4} />
    {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${60 + i * 100 + Math.sin(t * 2 + i) * 10} ${h * 0.72 + i * 18} q 30 -8 60 0`} stroke="#ffffff" strokeWidth={4} opacity={0.6} fill="none" />)}
    {[[60, 0.36], [w - 70, 0.34]].map(([x, y], i) => <g key={i}><path d={`M ${x} ${h * 0.62} L ${x + 8} ${h * y}`} stroke="#6a4a2a" strokeWidth={12} />{[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M ${x + 8} ${h * y} q ${-60 + k * 30} ${-20 + Math.abs(k - 2) * 10} ${-80 + k * 40} ${30}`} stroke="#2a7a3a" strokeWidth={14} fill="none" strokeLinecap="round" />)}</g>)}
  </g>
);

/** gece manzaralı çatı katı: cam duvar, şehir ışıkları, aydınlatılmış teras havuzu, mor-altın */
const Cati: React.FC<{ w: number; h: number; t: number }> = ({ w, h, t }) => (
  <g>
    <defs><linearGradient id="ctG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#120a2a" /><stop offset="0.55" stopColor="#3a1a5a" /><stop offset="1" stopColor="#120a20" /></linearGradient></defs>
    <rect width={w} height={h} fill="url(#ctG)" />
    {new Array(70).fill(0).map((_, i) => <rect key={i} x={(i * 53) % w} y={h * 0.4 + ((i * 37) % 160)} width={4 + (i % 3) * 2} height={3} fill={i % 4 ? "#ffd27a" : "#9ad0ff"} opacity={0.45 + 0.4 * Math.sin(t * 2 + i)} />)}
    {new Array(9).fill(0).map((_, i) => <rect key={`b${i}`} x={i * 70 - 10} y={h * 0.36 - 90 * ((i * 7) % 5) / 5} width={58} height={300} fill="#1a1030" opacity={0.85} />)}
    {/* cam duvar çerçeveleri */}
    {[0.18, 0.5, 0.82].map((u, i) => <rect key={`c${i}`} x={w * u - 5} y={0} width={10} height={h * 0.66} fill="#0a0612" />)}
    <rect y={h * 0.66} width={w} height={h * 0.34} fill="#2a1a36" />
    <path d={`M 20 ${h * 0.72} L ${w - 20} ${h * 0.72} L ${w} ${h * 0.92} L 0 ${h * 0.92} Z`} fill="#3ad0e8" opacity={0.85} />
    {[0, 1, 2, 3].map((i) => <path key={`d${i}`} d={`M ${40 + i * 130 + Math.sin(t * 2 + i) * 12} ${h * 0.76 + i * 22} q 40 -10 80 0`} stroke="#ffffff" strokeWidth={4} opacity={0.5} fill="none" />)}
    <ellipse cx={w * 0.5} cy={h * 0.82} rx={w * 0.4} ry={30} fill="#ffe08a" opacity={0.18} />
    {/* altın sarkıt lamba */}
    <path d={`M ${w * 0.7} 0 L ${w * 0.7} ${h * 0.2}`} stroke="#c8a050" strokeWidth={3} />
    <circle cx={w * 0.7} cy={h * 0.22} r={34} fill="#ffd27a" opacity={0.9} /><circle cx={w * 0.7} cy={h * 0.22} r={90} fill="#ffd27a" opacity={0.15} />
  </g>
);

const Dans: React.FC<{ w: number; h: number; t: number }> = ({ w, h, t }) => {
  const b = Math.sin(t * 9) * 14, k = Math.sin(t * 9 + 1.2);
  return (
    <g>
      <rect width={w} height={h} fill="#2a1a4a" />
      {new Array(14).fill(0).map((_, i) => <circle key={i} cx={(i * 97) % w} cy={120 + ((i * 131) % 500)} r={24 + (i % 3) * 10} fill={["#ff5ac8", "#5ad8ff", "#ffe14a"][i % 3]} opacity={0.25 + 0.15 * Math.sin(t * 4 + i)} />)}
      <circle cx={w / 2} cy={h * 0.28} r={120} fill="none" stroke="#ffffff" strokeWidth={14} opacity={0.5} />
      <rect y={h * 0.8} width={w} height={h * 0.2} fill="#3a2a5a" />
      <g transform={`translate(${w / 2} ${h * 0.8 + Math.abs(b) * 0.4})`}>
        <path d={`M -20 0 L ${-34 + k * 12} -120 M 20 0 L ${34 - k * 12} -120`} stroke="#2a3a8a" strokeWidth={26} strokeLinecap="round" />
        <rect x={-48} y={-250} width={96} height={140} rx={26} fill="#ff6a3a" stroke="#000" strokeWidth={3} />
        <path d={`M -44 -230 Q ${-120} ${-250 - 60 * k} ${-110 + 20 * k} ${-320 - 30 * k} M 44 -230 Q 120 ${-250 + 60 * k} ${110 - 20 * k} ${-320 + 30 * k}`} stroke="#f0c8a8" strokeWidth={20} fill="none" strokeLinecap="round" />
        <circle cx={0} cy={-300 + b * 0.3} r={50} fill="#f0c8a8" stroke="#000" strokeWidth={3} />
        <path d={`M -50 ${-312 + b * 0.3} Q 0 ${-380 + b * 0.3} 50 ${-312 + b * 0.3} Q 30 ${-345 + b * 0.3} 0 ${-342 + b * 0.3} Q -30 ${-345 + b * 0.3} -50 ${-312 + b * 0.3} Z`} fill="#3a2418" />
        <path d={`M -18 ${-285 + b * 0.3} Q 0 ${-270 + b * 0.3} 18 ${-285 + b * 0.3}`} stroke="#000" strokeWidth={4} fill="none" />
        <circle cx={-16} cy={-305 + b * 0.3} r={5} /><circle cx={16} cy={-305 + b * 0.3} r={5} />
      </g>
    </g>
  );
};

const Koridor: React.FC<{ w: number; h: number; t: number; f: number; yak: number; cam: number }> = ({ w, h, t, f, yak, cam }) => {
  const yk = Math.floor(cl(yak) * 14 + (random(`ak${Math.floor(f / 3)}`) > 0.82 ? 0.7 : 0)) / 14;
  const lamba = random(`akl${Math.floor(f / 2)}`) > 0.15 ? 1 : 0.35;
  const vx = w / 2, vy = h * 0.42;
  const s = 0.55 + 4.6 * yk * yk;
  return (
    <g>
      <rect width={w} height={h} fill="#0a0b0c" />
      {/* koridor perspektifi */}
      <path d={`M 0 0 L ${vx - 70} ${vy - 110} L ${vx - 70} ${vy + 120} L 0 ${h} Z`} fill="#26282a" />
      <path d={`M ${w} 0 L ${vx + 70} ${vy - 110} L ${vx + 70} ${vy + 120} L ${w} ${h} Z`} fill="#1e2022" />
      <path d={`M 0 ${h} L ${vx - 70} ${vy + 120} L ${vx + 70} ${vy + 120} L ${w} ${h} Z`} fill="#3a3c3a" />
      <rect x={vx - 70} y={vy - 110} width={140} height={230} fill="#131415" />
      <rect x={vx - 24} y={vy - 104} width={48} height={8} fill="#dfe8e8" opacity={0.7 * lamba} />
      <path d={`M ${vx - 70} ${vy - 96} L ${vx + 70} ${vy - 96} L ${w} ${h} L 0 ${h} Z`} fill="#cfdcdc" opacity={0.06 * lamba} />
      {[0.25, 0.5, 0.75].map((u, i) => <path key={i} d={`M ${u * w} ${h} L ${vx - 70 + u * 140} ${vy + 120}`} stroke="#2a2c2a" strokeWidth={3} />)}
      {/* kız: uzakta ayakta -> kesik kesik yaklaşır -> camda */}
      {cam < 0.5 ? (
        <g transform={`translate(${vx + (1 - yk) * 6} ${vy + 120 + yk * (h - vy - 40)}) scale(${s})`} filter="url(#akBul)">
          <KuyuKiz poz="ayak" t={t} adim={(t * 0.9) % 1} egik={12} kolR={yk * 0.2} kolL={yk * 0.2} ad="akk" />
        </g>
      ) : (
        <g transform={`translate(${w / 2} ${h * 0.86}) scale(8.4)`}><KuyuKiz poz="sur" t={t} cik={1} goz={0} ad="akc" /></g>
      )}
      <rect width={w} height={h} fill="#4a6a60" opacity={0.12} />
      {/* bozulma: yaklaştıkça artan yatay yırtılmalar, renk kayması, kare düşmesi */}
      {(() => {
        const g = 0.05 + 0.35 * yk + 0.4 * cam, sec = Math.floor(f / 2);
        if (random(`akq${sec}`) > g) return null;
        const n = 2 + Math.floor(random(`akn${sec}`) * 4);
        return <g>{new Array(n).fill(0).map((_, i) => { const y = random(`aqy${sec}_${i}`) * h, hh = 8 + random(`aqh${sec}_${i}`) * 50, dx = (random(`aqx${sec}_${i}`) - 0.5) * 60;
          return <g key={i}><rect x={dx} y={y} width={w} height={hh} fill="#cfe8e0" opacity={0.12} /><rect x={dx - 8} y={y} width={w} height={3} fill="#ff2a40" opacity={0.5} /><rect x={dx + 8} y={y + hh} width={w} height={3} fill="#2af0ff" opacity={0.5} /></g>; })}
          {random(`akd${sec}`) < 0.12 * g ? <rect width={w} height={h} fill="#000" opacity={0.85} /> : null}</g>;
      })()}
      {new Array(60).fill(0).map((_, i) => <rect key={i} x={random(`akg${f}_${i}`) * w} y={random(`aky${f}_${i}`) * h} width={3} height={2} fill="#fff" opacity={0.25} />)}
    </g>
  );
};


/** kuyu videosundaki emekleyen kız (sur). Video katmanında ya da (v.sikis açıkken) tüm videoların ÜSTÜNDE çizilir:
 *  B17 sıkışma: kız alt kenarı tutar; video yukarı kaydıkça (d = (kay - i)·h) gövde videoyla gider, eller ekranın alt kenarında kalır,
 *  kollar uzar/gerilir; videonun alt sınırı (dikiş) kollarını ve saçını ezer. v.sikisG [[T,0..1]] tutunma (1 tam, 0 bıraktı). */
const KuyuSurKiz: React.FC<{ w: number; h: number; t: number; tg: number; v: Prm; i: number; d?: number }> = ({ w, h, t, tg, v, i, d = 0 }) => {
  const don = kf1(v.don, tg, 0) > 0.5;
  const tk = don ? 0 : Math.floor(t * 7.5) / 7.5;
  const s = 6.5 + 4.5 * kf1(v.surYak, tg, 0);
  const tut = cl(kf1(v.sikisG, tg, 1));
  const elY = (d * tut) / s;                                          // eller alt kenarda kalır
  const sinir = (h - h * 0.985) / s;                                  // videonun alt kenarı (kızın yerelinde sabit)
  const acG = kf1(v.acG, tg, 0);                                      // acı: kıvranma (kesik titreme)
  const tit = acG > 0.01 ? Math.sin(tg * 31) * 0.8 * acG : 0;
  return <g transform={`translate(${w / 2 + tit * 4} ${h * 0.985}) scale(${s})`}>
    <KuyuKiz poz="sur" t={tk} cik={1} emek={d > 2 ? 0.25 : (tk * 1.25) % 1} emekG={d > 2 ? 0.4 : 1} cene={Math.max(kf1(v.cene, tg, 0), acG)} dis={Math.max(kf1(v.dis, tg, 0), acG)} agiz={kf1(v.agiz, tg, 0)}
      sacDag={kf1(v.sacDag, tg, 0)} sark={kf1(v.sark, tg, 0.25)} damla={1} kipir={1} elY={elY} sinir={d > 2 ? sinir : undefined} sinirG={cl(d / 60)} goz={kf1(v.goz, tg, 0)} ad={`kvs${i}`} />
  </g>;
};

/** dikey VHS kuyu videosu: kız sürekli değil KESİK KESİK (8 kare/sn) ilerler; yaklaştıkça bozulma artar; donunca saç da durur (çimen sallanmaya devam eder) */
const KuyuVideo: React.FC<{ w: number; h: number; t: number; tg: number; f: number; v: Prm; i: number }> = ({ w, h, t, tg, f, v, i }) => {
  const don = kf1(v.don, tg, 0) > 0.5;
  const yak0 = cl(kf1(v.yak, tg, 0));
  const kq = Math.floor(f / 4);                                       // 7,5 kare/sn kesiklik
  const yk = don ? yak0 : Math.floor(yak0 * 40 + (random(`kv${i}${kq}`) > 0.85 ? 0.6 : 0)) / 40;
  const e = Math.pow(yk, 1.6);
  const s = 0.95 + 13 * Math.pow(e, 2.4);
  const hz = h * 0.585;
  const ay = hz + e * h * 1.05;
  const tk = don ? 0 : Math.floor(t * 7.5) / 7.5;                      // kızın kendi zamanı (donunca sabit)
  const egik = kf1(v.egik, tg, 9);
  const bozul = cl(0.12 + 0.55 * yk * yk + kf1(v.bozul, tg, 0));
  const ruz = Math.sin(t * 1.3);
  return (
    <g>
      <defs>
        <linearGradient id={`kvG${i}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7d8783" /><stop offset="0.5" stopColor="#a9b2ae" /><stop offset="0.52" stopColor="#56615a" /><stop offset="1" stopColor="#2c342f" /></linearGradient>
        <radialGradient id={`kvV${i}`} cx="0.5" cy="0.48" r="0.72"><stop offset="0.45" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.78} /></radialGradient>
        <linearGradient id={`kvS${i}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c8d2ce" stopOpacity={0} /><stop offset="0.5" stopColor="#c8d2ce" stopOpacity={0.42} /><stop offset="1" stopColor="#c8d2ce" stopOpacity={0} /></linearGradient>
      </defs>
      <g style={{ filter: "saturate(0.22) contrast(1.18) brightness(0.92)" }}>
        <rect width={w} height={h} fill={`url(#kvG${i})`} />
        {/* ağaç sırası: kara, dişli siluet */}
        <path d={`M0 ${hz - 40} ${new Array(25).fill(0).map((_, k) => `L${k * 26} ${hz - 30 - 70 * random(`kt${k}`)} L${k * 26 + 13} ${hz - 22 - 30 * random(`ku${k}`)}`).join(" ")} L${w} ${hz - 30} L${w} ${hz + 6} L0 ${hz + 6} Z`} fill="#1e2420" />
        {/* çimen: rüzgârda eğilen saplar (kız donsa da sallanır) */}
        {new Array(90).fill(0).map((_, k) => { const gx = random(`kg${k}`) * w, gy = hz + 14 + Math.pow(random(`kh${k}`), 1.4) * (h - hz), L = 10 + (gy - hz) * 0.09;
          return <path key={k} d={`M${gx} ${gy} q${2 + ruz * 4} ${-L * 0.6} ${4 + ruz * L * 0.35} ${-L}`} stroke="#3a443c" strokeWidth={1.4 + (gy - hz) * 0.006} fill="none" />; })}
        {/* taş kuyu: kapağı yarı kaymış */}
        <g transform={`translate(${w / 2} ${hz + 4})`}>
          <path d="M -62 -40 L -62 8 Q 0 24 62 8 L 62 -40 Z" fill="#5d625c" stroke="#1c1e1b" strokeWidth={2} />
          {new Array(7).fill(0).map((_, k) => <path key={k} d={`M ${-62 + k * 20.6} -40 L ${-62 + k * 20.6} 12`} stroke="#383c37" strokeWidth={1.4} />)}
          {[-24, -8].map((y, k) => <path key={k} d={`M -62 ${y} Q 0 ${y + 10} 62 ${y}`} stroke="#383c37" strokeWidth={1.2} fill="none" />)}
          <ellipse cx={0} cy={-40} rx={64} ry={15} fill="#6c716a" stroke="#1c1e1b" strokeWidth={2} />
          <ellipse cx={0} cy={-40} rx={52} ry={10} fill="#050605" />
          <path d="M -40 -50 L 46 -58 L 70 -44 L -14 -36 Z" fill="#7a7e76" stroke="#1c1e1b" strokeWidth={2} />
        </g>
        {/* sis bandı */}
        <rect y={hz - 110} width={w} height={220} fill={`url(#kvS${i})`} />
        {/* kız: v.sur [[T,0|1]] açıkken videonun alt kenarına doğru dirsekleri üstünde sürünür (v.surYak büyür, v.cene/dis çene ve dişler) */}
        {kf1(v.sur, tg, 0) > 0.5 ? (kf1(v.sikis, tg, 0) > 0.5 ? null : <KuyuSurKiz w={w} h={h} t={t} tg={tg} v={v} i={i} />) : <g transform={`translate(${w / 2 + (1 - yk) * 8} ${ay}) scale(${s})`}>
          <ellipse cx={0} cy={0} rx={26} ry={4} fill="#000" opacity={0.25} />
          <KuyuKiz poz="ayak" t={don ? 3.3 : tk} adim={don ? 0.25 : (tk * 0.62) % 1} egik={egik} kolR={kf1(v.kol, tg, 0.04)} kolL={kf1(v.kol, tg, 0.04)} goz={kf1(v.goz, tg, 0)} cene={kf1(v.cene, tg, 0)} damla={1} ad={`kv${i}`} />
        </g>}
        <rect width={w} height={h} fill="#9fb2aa" opacity={0.1} />
      </g>
      {/* VHS: tarama, kayan bant, yırtılma, renk kayması, gren, vinyet */}
      {new Array(Math.ceil(h / 7)).fill(0).map((_, k) => <rect key={`s${k}`} y={k * 7} width={w} height={2} fill="#000" opacity={0.16} />)}
      <rect y={((f * 9) % (h + 300)) - 150} width={w} height={60} fill="#ffffff" opacity={0.05 + 0.05 * bozul} />
      {(() => {
        const sec = Math.floor(f / 2);
        if (random(`kvq${i}${sec}`) > bozul) return null;
        const n = 1 + Math.floor(random(`kvn${sec}`) * (2 + 4 * bozul));
        return <g>{new Array(n).fill(0).map((_, k) => { const y = random(`kvy${sec}_${k}`) * h, hh = 6 + random(`kvh${sec}_${k}`) * 46, dx = (random(`kvx${sec}_${k}`) - 0.5) * 70 * bozul;
          return <g key={k}><rect x={dx} y={y} width={w} height={hh} fill="#d8e8e0" opacity={0.1} /><rect x={dx - 9} y={y} width={w} height={3} fill="#ff2a40" opacity={0.45} /><rect x={dx + 9} y={y + hh} width={w} height={3} fill="#2af0ff" opacity={0.45} /></g>; })}
          {random(`kvd${sec}`) < 0.1 * bozul ? <rect width={w} height={h} fill="#000" opacity={0.9} /> : null}</g>;
      })()}
      {new Array(140).fill(0).map((_, k) => <rect key={`g${k}`} x={random(`kgx${f}_${k}`) * w} y={random(`kgy${f}_${k}`) * h} width={2 + random(`kgw${k}`) * 3} height={2} fill={k % 2 ? "#fff" : "#000"} opacity={0.3} />)}
      <rect width={w} height={h} fill={`url(#kvV${i})`} />
    </g>
  );
};

/** yatay eski kayıt (siyah bantlı): ortada titreyen beyaz halka */
const HalkaVideo: React.FC<{ w: number; h: number; t: number; f: number; i: number; oran?: number }> = ({ w, h, t, f, i, oran = 0.72 }) => {
  // halka çapı ekran genişliğinin `oran`ı (B17 kullanıcı düzeltmesi: telefonda halka çok küçüktü; 0,3 -> 0,72)
  const sc = (w * oran) / 48, vy = h * 0.42 - 45 * sc, vx = w / 2 - 80 * sc;
  return (
    <g>
      <rect width={w} height={h} fill="#020203" />
      <g transform={`translate(${vx} ${vy}) scale(${sc})`}><HalkaYayin mod={6} tt={t} f={f} uid={`ak${i}`} /></g>
      {new Array(50).fill(0).map((_, k) => <rect key={k} x={random(`ahx${f}_${k}`) * w} y={random(`ahy${f}_${k}`) * h} width={3} height={2} fill="#fff" opacity={0.12} />)}
    </g>
  );
};

/** gün batımı balkonunda yakışıklı çocuk (rig karakter, bel üstü) */
const CocukVideo: React.FC<{ w: number; h: number; t: number; tg: number; v: Prm; i: number }> = ({ w, h, t, tg, v, i }) => {
  const kim = castById((v.kim as string) ?? "cocuk724");
  const goz = kf1(v.goz, tg, 0) > 0.5;
  const sz = 2350;
  const kac = kf1(v.kac, tg, 0), bak = kf1(v.bak, tg, 0);   // B17: göz ucuyla bacağa bakar, gülüşü donar, kadrajdan kayar
  return (
    <g>
      <defs><linearGradient id={`cvG${i}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a3c78" /><stop offset="0.45" stopColor="#e86a5a" /><stop offset="0.7" stopColor="#ffb870" /><stop offset="1" stopColor="#ffd8a0" /></linearGradient></defs>
      <rect width={w} height={h} fill={`url(#cvG${i})`} />
      <circle cx={w * 0.24} cy={h * 0.62} r={70} fill="#fff0c0" opacity={0.85} />
      <rect y={h * 0.64} width={w} height={h * 0.36} fill="#2a2440" opacity={0.85} />
      {new Array(12).fill(0).map((_, k) => <rect key={k} x={k * 54} y={h * 0.6 - 30 * random(`cb${k}`)} width={40} height={200} fill="#1e1a32" />)}
      <g transform={`translate(${w / 2 - sz * 0.2 - kac * kac * w * 1.1} ${h * 0.12 + kac * 40}) rotate(${-kac * 8} ${sz * 0.2} ${sz * 0.5})`}>
        <Character look={kim} size={sz} pose={{ emotion: bak > 0.6 ? "saskin" : "alayci", lookX: 0.05 + 0.5 * bak, lookY: 0.45 * bak, tilt: kf1(v.egik, tg, -4) + Math.sin(t * 1.4) * 1.5, gozKis: goz ? [0, 1] : [0, 0], golgesiz: true, hideLegs: true, seed: 17 + i }} />
      </g>
      {/* balkon korkuluğu (ön plan) */}
      <rect y={h * 0.86} width={w} height={14} fill="#0e0c18" />
      {new Array(9).fill(0).map((_, k) => <rect key={k} x={20 + k * 70} y={h * 0.86} width={10} height={h * 0.14} fill="#0e0c18" />)}
      <rect width={w} height={h} fill="#ff9a5a" opacity={0.08} />
    </g>
  );
};

/** ekran içi: kaydırılan videolar + arayüz */
export const AkisEkran: React.FC<{ w: number; h: number; t: number; f: number; a: Prm }> = ({ w, h, t, f, a }) => {
  const kay0 = kf1(a.kay, t, 0), kfr = kay0 - Math.floor(kay0);
  const kay = a.kayDuz ? kay0 : Math.floor(kay0) + (kfr === 0 ? 0 : 1 - Math.pow(1 - kfr, 3) * (1 + 0.6 * kfr));
  const vids = (a.videolar ?? []) as Video[];
  const kq = a.koridor as Prm | undefined;
  const yak = kq ? kf1(kq.yak, t, 0) : 0, cam = kq ? kf1(kq.cam, t, 0) : 0;
  const menu = sst(kf1(a.menu, t, 0)), sec = kf1(a.sec, t, 0), bil = kf1(a.bildirim, t, 0);
  const i0 = Math.floor(kay);
  const ui = (v: Video, i: number) => (
    <g key={`u${i}`} fontFamily={SANS}>
      <rect y={h - 330} width={w} height={330} fill="url(#akAlt)" />
      <text x={34} y={h - 196} fontWeight={800} fontSize={32} fill="#fff">{v.ad ?? "@kullanici"}</text>
      <text x={34} y={h - 150} fontWeight={500} fontSize={27} fill="#fff" opacity={0.92}>{v.yazi ?? ""}</text>
      <rect x={0} y={h - 8} width={w} height={4} fill="#fff" opacity={0.25} /><rect x={0} y={h - 8} width={w * (((t + i * 1.7) / (4 + i)) % 1)} height={4} fill="#fff" opacity={0.85} />
      <text x={34} y={h - 108} fontWeight={500} fontSize={22} fill="#fff" opacity={0.7}>♪ orijinal ses · {v.ad ?? ""}</text>
      {[["♥", v.begeni ?? "12,4B", 0], ["●●●", "318", 1], ["➦", "Paylaş", 2]].map(([ik, sayi, k]) => (
        <g key={k as number} transform={`translate(${w - 64} ${h * 0.5 + (k as number) * 130})`}>
          <circle r={36} fill="#000" opacity={0.25} />
          <text y={k === 1 ? 6 : 14} textAnchor="middle" fontSize={k === 1 ? 16 : 40} fill="#fff" fontWeight={900}>{ik}</text>
          <text y={70} textAnchor="middle" fontSize={20} fill="#fff" fontWeight={700}>{sayi}</text>
        </g>
      ))}
    </g>
  );
  const ciz = (v: Video, i: number) => {
    const tt = t + i * 3.1;
    const vv = v as unknown as Prm;
    return v.tur === "araba" ? <Araba w={w} h={h} t={tt} renk={v.renk ?? "#d81e1e"} fiyat={v.fiyat} alarm={kf1(vv.alarm, t, 0)} />
      : v.tur === "cati" ? <Cati w={w} h={h} t={tt} />
      : v.tur === "villa" ? <Villa w={w} h={h} t={tt} />
      : v.tur === "dans" ? <Dans w={w} h={h} t={tt} />
      : v.tur === "kuyu" ? <KuyuVideo w={w} h={h} t={tt} tg={t} f={f} v={v as unknown as Prm} i={i} />
      : v.tur === "halka" ? <HalkaVideo w={w} h={h} t={tt} f={f} i={i} oran={(vv.oran as number | undefined) ?? 0.72} />
      : v.tur === "cocuk" ? <CocukVideo w={w} h={h} t={tt} tg={t} v={v as unknown as Prm} i={i} />
      : <Koridor w={w} h={h} t={t} f={f} yak={yak} cam={cam} />;
  };
  return (
    <g>
      <defs>
        <linearGradient id="akAlt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.7} /></linearGradient>
        <filter id="akBul"><feGaussianBlur stdDeviation={1.2} /></filter>
      </defs>
      {[i0, i0 + 1].filter((i) => i >= 0 && i < vids.length).map((i) => (
        <g key={i} transform={`translate(0 ${(i - kay) * h})`}>{ciz(vids[i], i)}{vids[i].tur === "koridor" && cam > 0.5 ? null : ui(vids[i], i)}</g>
      ))}
      {/* B17 sıkışma: kuyu videosundaki kız, alt kenarı tutarken bütün videoların üstünde (v.sikis) */}
      {[i0, i0 + 1].filter((i) => i >= 0 && i < vids.length && vids[i].tur === "kuyu").map((i) => {
        const vq = vids[i] as unknown as Prm;
        if (!(kf1(vq.sikis, t, 0) > 0.5 && kf1(vq.sur, t, 0) > 0.5)) return null;
        const d = Math.max(0, (kay - i) * h);
        return <g key={`sk${i}`} transform={`translate(0 ${(i - kay) * h})`}><KuyuSurKiz w={w} h={h} t={t + i * 3.1} tg={t} v={vq} i={i} d={d} /></g>;
      })}
      {/* B17: komşu videoya sarkan bacak (video katmanına bağlı; v.bacak [[T,0..1]], v.bacakX, v.bacakS, v.bacakKiv) */}
      {[i0, i0 + 1].filter((i) => i >= 0 && i < vids.length).map((i) => {
        const vq = vids[i] as unknown as Prm;
        const bg = kf1(vq.bacak, t, 0);
        if (bg <= 0.01) return null;
        const bx = (vq.bacakX ?? 0.62) * w, bs = vq.bacakS ?? 9;
        return <g key={`b${i}`} transform={`translate(${bx} ${(i - kay) * h - 120 + 160 * bg}) scale(${bs})`}><KuyuBacak t={t} kiv={kf1(vq.bacakKiv, t, 14)} kipir={1} ad={`ab${i}`} /></g>;
      })}
      {/* hız çizgileri (en fazla bir kez): a.hiz [[T,0..1]] */}
      {kf1(a.hiz, t, 0) > 0.01 ? <g opacity={kf1(a.hiz, t, 0)}>{new Array(22).fill(0).map((_, k) => { const x = random(`hz${k}`) * w, L = 200 + random(`hzl${k}`) * 500, y = ((random(`hzy${k}`) * h + t * 4000) % (h + L)) - L;
        return <path key={k} d={`M ${x} ${y} L ${x} ${y + L}`} stroke="#ffffff" strokeWidth={2 + random(`hzw${k}`) * 5} opacity={0.5} strokeLinecap="round" />; })}</g> : null}
      {/* uzun basış menüsü */}
      {menu > 0.01 ? (
        <g fontFamily={SANS}>
          <rect width={w} height={h} fill="#000" opacity={0.45 * menu} />
          <g transform={`translate(0 ${h - 420 * menu})`}>
            <rect width={w} height={460} rx={36} fill="#1c1c20" />
            <rect x={w / 2 - 40} y={16} width={80} height={8} rx={4} fill="#555" />
            {["İlgilenmiyorum", "Bildir", "Kaydet"].map((m, k) => (
              <g key={m} transform={`translate(0 ${70 + k * 110})`}>
                <rect x={24} width={w - 48} height={92} rx={20} fill={k === 0 && sec > 0.5 ? "#3a3a44" : "#26262c"} />
                <text x={60} y={58} fontSize={34} fontWeight={700} fill={k === 1 ? "#ff6a6a" : "#fff"}>{k === 0 ? "♡̸  " : k === 1 ? "⚑  " : "↓  "}{m}</text>
              </g>
            ))}
          </g>
        </g>
      ) : null}
      {bil > 0.01 ? (
        <g fontFamily={SANS} opacity={bil}>
          <rect x={30} y={h * 0.44} width={w - 60} height={96} rx={22} fill="#2a2a30" />
          <text x={w / 2} y={h * 0.44 + 58} textAnchor="middle" fontSize={26} fontWeight={700} fill="#fff">Bu tür videoları daha az göreceksin</text>
        </g>
      ) : null}
    </g>
  );
};

/** ekran camında örümcek ağı çatlağı (c 0..1 büyür) */
export const AkisCatlak: React.FC<{ cx: number; cy: number; c: number; r?: number }> = ({ cx, cy, c, r = 420 }) => {
  if (c <= 0.01) return null;
  const k: React.ReactNode[] = [];
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 + random(`ck${i}`) * 0.4;
    const L = r * (0.5 + 0.5 * random(`cl${i}`)) * sst(c * 1.4);
    let x = cx, y = cy, d = `M ${cx} ${cy}`;
    for (let s = 1; s <= 4; s++) { x = cx + Math.cos(a + (random(`cs${i}${s}`) - 0.5) * 0.3) * L * (s / 4); y = cy + Math.sin(a + (random(`cs${i}${s}`) - 0.5) * 0.3) * L * (s / 4); d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`; }
    k.push(<path key={i} d={d} stroke="#ffffff" strokeWidth={3} opacity={0.75} fill="none" />);
    k.push(<path key={`g${i}`} d={d} stroke="#000" strokeWidth={1.2} opacity={0.5} fill="none" transform="translate(2 2)" />);
  }
  for (let j = 1; j <= 3; j++) {
    const rr = r * 0.18 * j * sst(c * 1.4 - j * 0.15);
    if (rr > 2) k.push(<circle key={`r${j}`} cx={cx} cy={cy} r={rr} stroke="#ffffff" strokeWidth={2} opacity={0.5} fill="none" strokeDasharray={`${18 + j * 6} ${10 + j * 4}`} />);
  }
  return <g>{k}<circle cx={cx} cy={cy} r={14 * sst(c * 3)} fill="#ffffff" opacity={0.7} /></g>;
};
