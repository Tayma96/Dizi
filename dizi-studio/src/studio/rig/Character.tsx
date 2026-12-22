import React, { useId } from "react";
import { interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { Brow, EMOTION_FACE, Eye, Mouth, OUT, yuzKaristir } from "./face";
import { GESTURES, type FullArm } from "./gestures";
import { HairBack, HairFront } from "./hair";
import { Rakun } from "./rakun";
import type { Look, MouthCue, Pose, Prop, Viseme } from "./types";
import { KoruyucuBas, KoruyucuGovde, KoruyucuBacak } from "./koruyucu";
import { TekinsizBas, TekinsizGovde } from "./tekinsiz";
import { Sapka, SirtBas, SirtGovde } from "./donem80";
import { BilekEk, Gobek, TelefonYatay, YuzEk, KulaklikKablo, SacEk, PijamaBacak, Kask, KarMaske, KulakEk, MakyajAlt, MakyajUst, OnBoyun, SirtCanta, SlimeProp, TorsoDugme } from "./dugme";

const SW = 4;
/** 7/24 B16 P2 (GENEL): uzayan boyun tüpü. Taban (200, 334) -> baş pivotunun altı (200+dx, 296+dy); S eğrisi (kiv), kalınlık
 *  tabanda 40, başta 40·s (perspektif). Önce dış çizgi geçişi, sonra ten; üstüne kiriş (tendon) gölgesi ve tabanda kırışıklar. */
const UzunBoyun: React.FC<{ b: { dx: number; dy: number; s?: number; kiv?: number }; skin: string; shade: string }> = ({ b, skin, shade }) => {
  const s = b.s ?? 1, kv = b.kiv ?? 0;
  const P0: [number, number] = [200, 334], P3: [number, number] = [200 + b.dx, 300 + b.dy - 4 * s];
  const L = Math.hypot(P3[0] - P0[0], P3[1] - P0[1]) || 1;
  const nx = -(P3[1] - P0[1]) / L, ny = (P3[0] - P0[0]) / L;
  const P1: [number, number] = [P0[0] + (P3[0] - P0[0]) * 0.3 + nx * kv, P0[1] - 60 + (P3[1] - P0[1]) * 0.3 + ny * kv];
  const P2: [number, number] = [P0[0] + (P3[0] - P0[0]) * 0.7 - nx * kv, P0[1] + (P3[1] - P0[1]) * 0.7 - ny * kv + 40 * s];
  const N = 22;
  const pts = new Array(N + 1).fill(0).map((_, i) => {
    const u = i / N, a = (1 - u) ** 3, c1 = 3 * (1 - u) ** 2 * u, c2 = 3 * (1 - u) * u * u, d = u ** 3;
    return [a * P0[0] + c1 * P1[0] + c2 * P2[0] + d * P3[0], a * P0[1] + c1 * P1[1] + c2 * P2[1] + d * P3[1], 38 * (1 + (s - 1) * u)] as [number, number, number];
  });
  const seg = (w: (k: number) => number, c: string, op = 1, dx = 0) => pts.slice(1).map((p, i) => (
    <path key={i} d={`M ${(pts[i][0] + dx * pts[i][2]).toFixed(1)} ${pts[i][1].toFixed(1)} L ${(p[0] + dx * p[2]).toFixed(1)} ${p[1].toFixed(1)}`} stroke={c} strokeWidth={w(p[2])} strokeLinecap="round" opacity={op} fill="none" />
  ));
  return (
    <g>
      {seg((k) => k + 2 * SW, OUT)}
      {seg((k) => k, skin)}
      {seg((k) => k * 0.22, shade, 0.55, 0.22)}
      {seg((k) => k * 0.1, shade, 0.4, -0.25)}
      {[0, 1, 2].map((i) => <path key={i} d={`M ${186 + i * 2} ${318 - i * 12} q 14 6 28 0`} stroke={shade} strokeWidth={3} fill="none" opacity={0.6} />)}
    </g>
  );
};
const AHIZE_DX = 34, AHIZE_ROT = 22; // ahize yüzün yanında: üst uç kulakta, alt uç ağız köşesinin dışında

export const AGE = {
  child: { sx: 0.8, sy: 0.6, head: 0.94 },
  teen: { sx: 0.9, sy: 0.86, head: 0.97 },
  adult: { sx: 1, sy: 1, head: 1 },
  old: { sx: 1, sy: 0.97, head: 1 },
} as const;
const BUILD = { slim: 0.9, normal: 1, heavy: 1.24 } as const;

const SHORT_SLEEVES = new Set(["tshirt", "dress", "police", "yerli", "atlet", "badi", "elbiseSik", "crop", "pestamal"]);
const LONG_COATS = new Set(["coat", "labcoat"]);

const useBlink = (seed: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // kullanıcı (30 Kasım 2026): herkes ~4 sn'de bir, HIZLI kırpar (kapan-aç ~0,13 sn)
  const period = Math.round(fps * (3.7 + random(`blink-${seed}`) * 0.6));
  const offset = Math.round(random(`blink-o-${seed}`) * period);
  const t = (frame + offset) % period;
  return interpolate(t, [0, 1.5, 2.5, 4], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
};

const currentViseme = (cues: MouthCue[], time: number): Viseme | null => {
  if (!cues.length || time < cues[0].t - 0.02) return null;
  const last = cues[cues.length - 1];
  if (time > last.t + 0.15) return null;
  let v: Viseme = "X";
  for (const c of cues) {
    if (c.t <= time + 0.02) v = c.v;
    else break;
  }
  return v;
};

const sleeveColor = (look: Look) => {
  const t = look.outfit.type;
  if (t === "labcoat") return "#f2f2ee";
  if (t === "school") return "#f6f5f0";
  return look.outfit.top;
};


/** 7/24 B11: siyah askılı badi + pembe saten şort (dantel paça). Kum saati beden; omuz, göğüs üstü, kollar ve bacaklar ten. */
const Badi: React.FC<{ look: Look }> = ({ look }) => {
  const skin = look.skin, sh = look.skinShade;
  const govde = "M 132 340 Q 200 322 268 340 Q 290 372 278 446 Q 258 500 252 520 Q 276 570 278 632 Q 200 648 122 632 Q 124 570 148 520 Q 142 500 122 446 Q 110 372 132 340 Z";
  const siyah = "#1b1820", parlak = "#4a4458";
  return (
    <g>
      <path d={govde} fill={siyah} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
      {/* göğüs üstü + omuzlar ten; derin olmayan oval yaka */}
      <path d="M 131 341 Q 200 322 269 341 Q 278 352 272 366 L 252 356 Q 226 410 200 412 Q 174 410 148 356 L 128 366 Q 122 352 131 341 Z" fill={skin} />
      <path d="M 148 356 Q 174 410 200 412 Q 226 410 252 356" fill="none" stroke={OUT} strokeWidth={3.5} />
      <path d="M 160 352 Q 200 372 240 352" stroke={sh} strokeWidth={4} fill="none" opacity={0.55} />
      {/* ince askılar */}
      <path d="M 150 357 L 156 331 M 250 357 L 244 331" stroke={siyah} strokeWidth={7} strokeLinecap="round" />
      {/* göğüs altı yumuşak kontur + bel inceliği + saten parlaklık */}
      <path d="M 150 452 Q 174 472 197 456 M 203 456 Q 226 472 250 452" stroke="#000" strokeWidth={3.5} fill="none" opacity={0.55} />
      <path d="M 160 418 Q 172 410 186 418 M 214 418 Q 228 410 240 418" stroke={parlak} strokeWidth={5} fill="none" opacity={0.7} strokeLinecap="round" />
      <path d="M 252 380 Q 266 450 252 510 Q 248 560 262 610" stroke={parlak} strokeWidth={7} fill="none" opacity={0.6} strokeLinecap="round" />
      <path d="M 150 520 Q 200 532 250 520" stroke="#000" strokeWidth={2.5} fill="none" opacity={0.3} />
      {/* saten şort: belde lastik, kalçaya oturan, dantel paçalar */}
      <path d="M 124 590 Q 200 602 276 590 L 284 650 Q 246 664 204 654 L 200 640 L 196 654 Q 154 664 116 650 Z" fill="#f4a6c0" stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M 129 592 Q 200 604 271 592 L 272 606 Q 200 618 128 606 Z" fill="#e888a8" stroke={OUT} strokeWidth={2.5} />
      <path d="M 238 610 Q 262 630 268 652" stroke="#ffffff" strokeWidth={6} opacity={0.45} fill="none" strokeLinecap="round" />
      <path d="M 200 618 L 200 640" stroke={OUT} strokeWidth={2.5} opacity={0.5} />
      {[[116, 650, 196, 654], [204, 654, 284, 650]].map(([x1, y1, x2, y2], i) => (
        <g key={i}>{new Array(7).fill(0).map((_, j) => { const u = (j + 0.5) / 7; const x = x1 + (x2 - x1) * u, y = y1 + (y2 - y1) * u + 4 * Math.sin(u * Math.PI); return <circle key={j} cx={x} cy={y + 3} r={6} fill="#fff6fa" stroke="#e0a0b8" strokeWidth={1.5} />; })}</g>
      ))}
      {/* küçük fiyonk (bel) */}
      <path d="M 190 600 q -12 -8 -12 2 q 0 10 12 2 Z M 210 600 q 12 -8 12 2 q 0 10 -12 2 Z" fill="#ff6f9a" stroke={OUT} strokeWidth={2} />
      <circle cx={200} cy={601} r={4} fill="#ff6f9a" stroke={OUT} strokeWidth={2} />
    </g>
  );
};

/** 7/24 B13: şık askılı elbise. Badi'nin kum saati bedeni üstüne: kalp yaka + ince askılar, oturan korsaj, altın ince kemer + küçük
 *  fiyonk, belden dizüstüne kloş saten etek (yumuşak dalgalı etek ucu, kıvrım gölgeleri, saten parlaklık). Renkler: top, topShade, accent. */
const ElbiseSik: React.FC<{ look: Look }> = ({ look }) => {
  const skin = look.skin, sh = look.skinShade, out = look.outfit;
  const ana = out.top, golge = out.topShade, kemer = out.accent ?? "#d8b060";
  const korsaj = "M 132 340 Q 200 322 268 340 Q 290 372 278 446 Q 258 500 252 522 L 148 522 Q 142 500 122 446 Q 110 372 132 340 Z";
  const mini = !!(out as { mini?: boolean }).mini;
  const etek = mini
    ? "M 148 520 Q 200 528 252 520 Q 284 570 290 648 Q 276 662 256 656 Q 238 666 220 658 Q 200 668 180 658 Q 162 666 144 656 Q 124 662 110 648 Q 116 570 148 520 Z"
    : "M 148 520 Q 200 528 252 520 Q 290 600 314 724 Q 296 744 272 734 Q 250 748 226 738 Q 200 750 174 738 Q 150 748 128 734 Q 104 744 86 724 Q 110 600 148 520 Z";
  return (
    <g>
      <path d={etek} fill={ana} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
      {/* kloş kıvrımları + yan gölge + saten parlaklık */}
      {(mini ? [[172, 540, 152, 650], [200, 542, 200, 656], [228, 540, 248, 650]] : [[170, 540, 140, 736], [200, 542, 200, 744], [230, 540, 260, 736]]).map(([x1, y1, x2, y2], i) => <path key={i} d={`M ${x1} ${y1} Q ${(x1 + x2) / 2 + (i - 1) * 6} ${(y1 + y2) / 2} ${x2} ${y2}`} stroke={golge} strokeWidth={6} fill="none" opacity={0.8} strokeLinecap="round" />)}
      <path d={mini ? "M 252 524 Q 280 572 286 644 Q 274 656 262 652 Q 262 590 244 530 Z" : "M 252 524 Q 288 600 310 720 Q 296 736 276 730 Q 268 620 244 530 Z"} fill={golge} opacity={0.55} />
      <path d={mini ? "M 156 556 Q 146 600 140 636" : "M 156 560 Q 140 630 130 700"} stroke="#ffffff" strokeWidth={7} opacity={0.35} fill="none" strokeLinecap="round" />
      <path d={mini ? "M 214 556 Q 216 600 214 636" : "M 214 560 Q 218 630 214 700"} stroke="#ffffff" strokeWidth={5} opacity={0.22} fill="none" strokeLinecap="round" />
      <path d={korsaj} fill={ana} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
      {/* omuzlar + göğüs üstü ten; kalp yaka */}
      <path d="M 131 341 Q 200 322 269 341 Q 278 352 272 366 L 254 372 Q 244 396 224 394 Q 210 392 200 404 Q 190 392 176 394 Q 156 396 146 372 L 128 366 Q 122 352 131 341 Z" fill={skin} />
      <path d="M 146 372 Q 156 396 176 394 Q 190 392 200 404 Q 210 392 224 394 Q 244 396 254 372" fill="none" stroke={OUT} strokeWidth={3.5} />
      <path d="M 164 360 Q 200 378 236 360" stroke={sh} strokeWidth={4} fill="none" opacity={0.5} />
      <path d="M 150 372 L 158 332 M 250 372 L 242 332" stroke={ana} strokeWidth={6} strokeLinecap="round" />
      {/* korsaj dikiş çizgileri + yan gölge + parlaklık */}
      <path d="M 176 404 Q 178 470 174 520 M 224 404 Q 222 470 226 520" stroke={golge} strokeWidth={4} fill="none" opacity={0.8} />
      <path d="M 252 380 Q 266 450 252 516" stroke={golge} strokeWidth={9} fill="none" opacity={0.6} strokeLinecap="round" />
      <path d="M 160 420 Q 170 412 184 420" stroke="#ffffff" strokeWidth={5} fill="none" opacity={0.4} strokeLinecap="round" />
      {/* ince kemer + küçük fiyonk */}
      <path d="M 148 516 Q 200 528 252 516 L 252 530 Q 200 542 148 530 Z" fill={kemer} stroke={OUT} strokeWidth={2.5} />
      <path d="M 222 526 q -14 -12 -16 0 q 2 12 16 0 Z M 238 526 q 14 -12 16 0 q -2 12 -16 0 Z" fill={kemer} stroke={OUT} strokeWidth={2} />
      <circle cx={230} cy={527} r={4.5} fill={kemer} stroke={OUT} strokeWidth={2} />
    </g>
  );
};

/** 7/24 B13: kombin: crop üst (kalp yaka, ince askı, göğüs altında biter; göbek ve bel açık) + alt:
 *  "etek": yüksek bel pileli mini etek; "sort": yüksek bel kot şort (kemer halkası, düğme, kesik/püsküllü paça). Renkler: top/topShade, bottom, accent. */
const Crop: React.FC<{ look: Look }> = ({ look }) => {
  const skin = look.skin, sh = look.skinShade, out = look.outfit;
  const alt = (out as { alt?: string }).alt ?? "etek";
  const ust = out.top, ustG = out.topShade, altR = out.bottom ?? "#2a2a34", ac = out.accent ?? "#d8b060";
  const govde = "M 132 340 Q 200 322 268 340 Q 290 372 278 446 Q 258 500 252 520 Q 272 560 274 600 Q 200 610 126 600 Q 128 560 148 520 Q 142 500 122 446 Q 110 372 132 340 Z";
  const altKoyu = alt === "sort" ? "#3e5a86" : "#000";
  return (
    <g>
      {/* çıplak gövde (bel, göbek) */}
      <path d={govde} fill={skin} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M 196 500 Q 200 512 204 500" stroke={sh} strokeWidth={3.5} fill="none" />
      <path d="M 150 470 Q 160 500 152 530 M 250 470 Q 240 500 248 530" stroke={sh} strokeWidth={4} fill="none" opacity={0.5} />
      {/* crop üst */}
      <path d="M 132 340 Q 200 322 268 340 Q 290 372 280 462 Q 262 478 200 482 Q 138 478 120 462 Q 110 372 132 340 Z" fill={ust} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
      {/* derin kalp yaka: göğüs üstü ten, ortada dekolte çizgisi */}
      <path d="M 131 341 Q 200 322 269 341 Q 278 352 272 366 L 256 374 Q 250 406 228 410 Q 210 412 200 426 Q 190 412 172 410 Q 150 406 144 374 L 128 366 Q 122 352 131 341 Z" fill={skin} />
      <path d="M 144 374 Q 150 406 172 410 Q 190 412 200 426 Q 210 412 228 410 Q 250 406 256 374" fill="none" stroke={OUT} strokeWidth={3.5} />
      {look.temizGovde ? null : <path d="M 200 398 Q 197 410 200 424" stroke={sh} strokeWidth={4} fill="none" strokeLinecap="round" />}
      <path d="M 178 396 Q 188 404 196 400 M 222 396 Q 212 404 204 400" stroke={sh} strokeWidth={3.5} fill="none" opacity={look.temizGovde ? 0.3 : 0.7} strokeLinecap="round" />
      {look.temizGovde ? null : <path d="M 164 360 Q 200 376 236 360" stroke={sh} strokeWidth={4} fill="none" opacity={0.45} />}
      <path d="M 146 374 L 158 332 M 254 374 L 242 332" stroke={ust} strokeWidth={6} strokeLinecap="round" />
      <path d="M 124 458 Q 200 474 276 458" stroke={ustG} strokeWidth={5} fill="none" />
      <path d="M 254 384 Q 272 430 264 466" stroke={ustG} strokeWidth={8} fill="none" opacity={0.6} strokeLinecap="round" />
      {/* göğüs hatları: alt kontur gölgesi + kumaşta yuvarlak parlaklık */}
      <path d="M 146 438 Q 170 456 196 442 M 204 442 Q 230 456 254 438" stroke="#000" strokeWidth={3.5} fill="none" opacity={0.28} strokeLinecap="round" />
      <path d="M 158 424 Q 166 414 180 418 M 220 418 Q 234 414 242 424" stroke="#ffffff" strokeWidth={5} fill="none" opacity={0.55} strokeLinecap="round" />
      {alt === "sort" ? (
        <g>
          <path d="M 146 524 Q 200 534 254 524 Q 276 570 284 640 Q 248 652 206 646 L 200 628 L 194 646 Q 152 652 116 640 Q 124 570 146 524 Z" fill={altR} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M 147 526 Q 200 536 253 526 L 256 542 Q 200 552 144 542 Z" fill={altKoyu} opacity={0.35} stroke={OUT} strokeWidth={2.5} />
          <circle cx={200} cy={540} r={5} fill={ac} stroke={OUT} strokeWidth={2} />
          <path d="M 200 548 V 600 M 160 560 Q 172 580 186 572 M 240 560 Q 228 580 214 572" stroke={altKoyu} strokeWidth={3} fill="none" opacity={0.6} />
          {[[118, 640, 196, 646], [204, 646, 282, 640]].map(([x1, y1, x2, y2], i) => (
            <g key={i}>{new Array(9).fill(0).map((_, j) => { const u = (j + 0.5) / 9; const x = x1 + (x2 - x1) * u, y = y1 + (y2 - y1) * u; return <path key={j} d={`M ${x} ${y} l ${(j % 2 ? 2 : -2)} 9`} stroke="#e8eef6" strokeWidth={3} strokeLinecap="round" />; })}</g>
          ))}
          <path d="M 252 560 Q 268 600 270 634" stroke="#ffffff" strokeWidth={6} opacity={0.25} fill="none" strokeLinecap="round" />
        </g>
      ) : (
        <g>
          <path d="M 148 522 Q 200 532 252 522 Q 288 590 300 690 Q 200 712 100 690 Q 112 590 148 522 Z" fill={altR} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
          {[118, 144, 172, 200, 228, 256, 282].map((x, i) => <path key={i} d={`M ${200 + (x - 200) * 0.5} 536 L ${x} 696`} stroke={altKoyu} strokeWidth={3} opacity={0.35} />)}
          <path d="M 148 522 Q 200 532 252 522 L 254 538 Q 200 548 146 538 Z" fill={ac} stroke={OUT} strokeWidth={2.5} />
          <path d="M 250 556 Q 280 620 290 680" stroke="#ffffff" strokeWidth={6} opacity={0.22} fill="none" strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

/** 7/24 B11: AŞIRI ŞİRİN göz bandı: pembe peluş, kedi kulakları, işlemeli kapalı uykulu gözler (kirpikli), al yanaklar,
 *  yan fiyonk, kalp dikiş. b: 1 = gözlerde, 2 = alnına itilmiş (arası kayar). Baş grubunda çizilir. */
const GozBandi: React.FC<{ b: number; dx: number }> = ({ b, dx }) => {
  const u = Math.max(0, Math.min(1, b - 1));
  const ty = -70 * u, sc = 1 - 0.08 * u;
  const P = "#ffb3cc", PK = "#ff8fb3", IC = "#ffe1ec", D = "#6a2a50";
  return (
    <g transform={`translate(${dx} ${ty}) translate(200 198) scale(${sc}) translate(-200 -198)`} opacity={Math.min(1, b * 4)}>
      {/* lastik bant (başın iki yanında) */}
      <path d="M 104 196 Q 112 186 126 188 M 296 196 Q 288 186 274 188" stroke={PK} strokeWidth={9} strokeLinecap="round" fill="none" />
      {/* kedi kulakları */}
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M ${200 + s * 38} 172 L ${200 + s * 62} 134 L ${200 + s * 76} 170 Z`} fill={P} stroke={OUT} strokeWidth={3.5} strokeLinejoin="round" />
          <path d={`M ${200 + s * 46} 168 L ${200 + s * 61} 146 L ${200 + s * 69} 168 Z`} fill={PK} />
        </g>
      ))}
      {/* peluş gövde: yumuşak bulut kenar */}
      <path d="M 124 196 Q 122 166 156 164 Q 178 160 200 170 Q 222 160 244 164 Q 278 166 276 196 Q 280 228 248 232 Q 226 236 210 222 Q 200 214 190 222 Q 174 236 152 232 Q 120 228 124 196 Z" fill={P} stroke={OUT} strokeWidth={3.5} strokeLinejoin="round" />
      <path d="M 134 196 Q 134 174 158 172 Q 178 170 198 180 Q 222 170 242 172 Q 266 174 266 196 Q 268 220 246 222 Q 226 226 212 214 Q 200 206 188 214 Q 174 226 154 222 Q 132 220 134 196 Z" fill="none" stroke={IC} strokeWidth={3} strokeDasharray="5 5" />
      <ellipse cx={168} cy={180} rx={16} ry={6} fill="#ffffff" opacity={0.5} />
      {/* işlemeli uykulu gözler + kirpikler */}
      {[-1, 1].map((s) => (
        <g key={`g${s}`}>
          <path d={`M ${200 + s * 26} 198 Q ${200 + s * 46} 212 ${200 + s * 66} 198`} stroke={D} strokeWidth={4.5} fill="none" strokeLinecap="round" />
          {[0.15, 0.5, 0.85].map((q) => { const x = 200 + s * (26 + 40 * q), y = 198 + 14 * Math.sin(q * Math.PI) * 0.72; return <path key={q} d={`M ${x} ${y} l ${s * (q - 0.5) * 6} 8`} stroke={D} strokeWidth={3} strokeLinecap="round" />; })}
          <ellipse cx={200 + s * 50} cy={219} rx={11} ry={6} fill="#ff6f9a" opacity={0.6} />
        </g>
      ))}
      {/* minik kalp dikiş (ortada) */}
      <path d="M 200 192 q -6 -7 -10 -2 q -3 5 10 13 q 13 -8 10 -13 q -4 -5 -10 2 Z" fill="#ff5f8f" stroke={D} strokeWidth={1.6} />
      {/* yan fiyonk (sağ üst) */}
      <g transform="translate(262 170) rotate(18)">
        <path d="M 0 0 q -22 -16 -24 2 q 2 16 24 -2 Z M 0 0 q 22 -16 24 2 q -2 16 -24 -2 Z" fill="#ff6f9a" stroke={OUT} strokeWidth={2.5} />
        {[[-14, -2], [12, 2], [-8, 5], [16, -4]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2} fill="#ffffff" />)}
        <circle cx={0} cy={0} r={5.5} fill="#ff4f86" stroke={OUT} strokeWidth={2} />
      </g>
    </g>
  );
};

/* ------------------------------ props ------------------------------ */
const HandProp: React.FC<{ prop: Prop; x: number; y: number; look: Look }> = ({ prop, x, y }) => {
  switch (prop) {
    case "telefon":
      return (
        <g>
          <rect x={x - 16} y={y - 70} width={32} height={62} rx={7} fill="#222630" stroke={OUT} strokeWidth={3} />
          <rect x={x - 11} y={y - 64} width={22} height={46} rx={3} fill="#5d7fb0" />
        </g>
      );
    case "poset":
      return (
        <g>
          <path d={`M ${x - 44} ${y + 18} L ${x + 40} ${y + 18} L ${x + 52} ${y + 158} Q ${x} ${y + 178} ${x - 54} ${y + 158} Z`} fill="#f3f1ea" stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
          <path d={`M ${x - 30} ${y + 28} Q ${x - 34} ${y - 52} ${x - 10} ${y - 56} Q ${x + 6} ${y - 52} ${x + 2} ${y + 28} Z`} fill="#d79a4e" stroke={OUT} strokeWidth={SW} />
          <path d={`M ${x - 26} ${y - 22} L ${x - 8} ${y - 28} M ${x - 28} ${y - 2} L ${x - 6} ${y - 8}`} stroke="#8a5523" strokeWidth={3} />
        </g>
      );
    case "fincan":
      return (
        <g>
          <path d={`M ${x - 22} ${y - 40} L ${x + 22} ${y - 40} L ${x + 18} ${y - 4} Q ${x} ${y + 4} ${x - 18} ${y - 4} Z`} fill="#f4eee4" stroke={OUT} strokeWidth={3.5} />
          <path d={`M ${x + 20} ${y - 32} q 16 4 2 20`} fill="none" stroke={OUT} strokeWidth={3.5} />
          <path d={`M ${x - 6} ${y - 52} q 6 -10 0 -20 M ${x + 6} ${y - 50} q 6 -10 0 -20`} stroke="#fff" strokeOpacity={0.6} strokeWidth={3} fill="none" />
        </g>
      );
    case "tablet":
      // tablet: ekranı karşıdakine dönük; arka yüzü koyu, kenarından soğuk ekran ışığı taşar
      return (
        <g>
          <defs><radialGradient id="tbHale"><stop offset="0" stopColor="#9fc4ff" stopOpacity={0.22} /><stop offset="1" stopColor="#9fc4ff" stopOpacity={0} /></radialGradient></defs>
          <ellipse cx={x + 30} cy={y - 76} rx={150} ry={140} fill="url(#tbHale)" />
          <rect x={x - 46} y={y - 150} width={92} height={136} rx={12} fill="#16181c" stroke={OUT} strokeWidth={3.5} />
          <rect x={x - 40} y={y - 144} width={80} height={124} rx={8} fill="#2a3446" />
          <path d={`M ${x + 40} ${y - 140} v 116`} stroke="#9fc4ff" strokeWidth={4} opacity={0.8} />
          <circle cx={x} cy={y - 60} r={5} fill="#3a3e44" />
        </g>
      );
    case "hindistan":
      // yarım hindistan cevizi kabuğu, içinde su
      return (
        <g>
          <path d={`M ${x - 40} ${y - 40} Q ${x - 44} ${y + 10} ${x} ${y + 14} Q ${x + 44} ${y + 10} ${x + 40} ${y - 40} Z`} fill="#6a4a2c" stroke={OUT} strokeWidth={3.5} />
          <ellipse cx={x} cy={y - 40} rx={40} ry={11} fill="#f4ecd8" stroke={OUT} strokeWidth={3} />
          <ellipse cx={x} cy={y - 39} rx={32} ry={7} fill="#cfe4e8" />
          <path d={`M ${x - 30} ${y - 24} q 10 6 20 0 M ${x + 4} ${y - 12} q 10 6 20 0`} stroke="#4a321c" strokeWidth={2} fill="none" />
        </g>
      );
    case "kasik":
      return (
        <g>
          <path d={`M ${x} ${y} L ${x - 6} ${y - 70}`} stroke="#c8ccd0" strokeWidth={7} strokeLinecap="round" />
          <ellipse cx={x - 7} cy={y - 82} rx={11} ry={16} fill="#d8dce0" stroke={OUT} strokeWidth={2.5} />
        </g>
      );
    case "kagit":
      // A4 kural kâğıdı (elde dik tutulur)
      return (
        <g transform={`rotate(-6 ${x} ${y})`}>
          <rect x={x - 46} y={y - 128} width={92} height={128} rx={3} fill="#fbfaf4" stroke={OUT} strokeWidth={3.5} />
          <rect x={x - 26} y={y - 118} width={52} height={9} fill="#b81818" />
          {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${x - 36} ${y - 96 + i * 22} h 10 M ${x - 22} ${y - 96 + i * 22} H ${x + 36} M ${x - 22} ${y - 88 + i * 22} H ${x + 20}`} stroke="#6a6a6a" strokeWidth={2.5} />)}
        </g>
      );
    case "koli":
      // karton koli (kol altında/önde taşınır; sağ elin öğesi): kapak katları, bant
      return (
        <g transform={`rotate(-4 ${x} ${y})`}>
          <rect x={x - 110} y={y - 120} width={170} height={130} rx={5} fill="#c89a62" stroke={OUT} strokeWidth={3.5} />
          <path d={`M ${x - 110} ${y - 120} l 18 -22 h 134 l 18 22`} fill="#b8884e" stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
          <rect x={x - 36} y={y - 120} width={22} height={130} fill="#d8c8a0" opacity={0.85} />
          <path d={`M ${x - 96} ${y - 40} h 40`} stroke="#5a4028" strokeWidth={4} />
        </g>
      );
    case "havluYigin":
      // katlı havlu yığını (iki elle göğüs önünde taşınır; sağ elin tuttuğu öğe olarak verilir): 4 havlu, kenar kıvrımları
      return (
        <g transform={`rotate(-3 ${x} ${y})`}>
          {["#f4f2ea", "#c8d8e4", "#f4f2ea", "#e8e0cc"].map((r, i) => (
            <g key={i}>
              <rect x={x - 96} y={y - 30 - i * 26} width={150} height={28} rx={9} fill={r} stroke={OUT} strokeWidth={3} />
              <path d={`M ${x - 86} ${y - 18 - i * 26} h 128`} stroke="#00000018" strokeWidth={3} />
            </g>
          ))}
        </g>
      );
    case "cikolata":
      return (
        <g transform={`rotate(-12 ${x} ${y})`}>
          <rect x={x - 16} y={y - 70} width={32} height={84} rx={4} fill="#5a2a8a" stroke={OUT} strokeWidth={3} />
          <rect x={x - 16} y={y - 40} width={32} height={22} fill="#f2c21a" />
          <path d={`M ${x - 16} ${y - 70} l 4 -8 l 8 6 l 8 -6 l 8 6 l 4 -6 L ${x + 16} ${y - 70}`} fill="#c0c4cc" stroke={OUT} strokeWidth={2} />
        </g>
      );
    case "onluk_top":
      // buruşturulmuş turuncu önlük: kumaş top, kıvrımlar, sarkan askı
      return (
        <g>
          <path d={`M ${x - 40} ${y - 6} Q ${x - 46} ${y - 44} ${x - 14} ${y - 52} Q ${x + 18} ${y - 64} ${x + 40} ${y - 36} Q ${x + 52} ${y - 4} ${x + 30} ${y + 22} Q ${x} ${y + 36} ${x - 28} ${y + 22} Z`} fill="#e8701a" stroke={OUT} strokeWidth={3.5} strokeLinejoin="round" />
          <path d={`M ${x - 26} ${y - 30} q 14 10 30 -4 M ${x - 8} ${y + 6} q 16 -14 32 -2 M ${x + 6} ${y - 44} q -2 16 10 24`} stroke="#b8520e" strokeWidth={3} fill="none" />
          <path d={`M ${x + 30} ${y + 18} q 18 26 6 52`} stroke="#e8701a" strokeWidth={7} fill="none" strokeLinecap="round" />
        </g>
      );
    case "ambalaj":
      // boş çikolata ambalajı (B2'deki kızın çikolatası): mor, sarı bant, yırtık uç, gümüş folyo; parmaklar arasında
      return (
        <g transform={`rotate(-18 ${x} ${y})`}>
          <path d={`M ${x - 22} ${y - 96} L ${x + 22} ${y - 92} L ${x + 20} ${y + 6} L ${x - 20} ${y + 4} Z`} fill="#5a2a8a" stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
          <rect x={x - 21} y={y - 56} width={42} height={24} fill="#f2c21a" transform={`rotate(2 ${x} ${y - 44})`} />
          <path d={`M ${x - 22} ${y - 96} l 6 -10 l 7 8 l 8 -12 l 7 10 l 6 -6 L ${x + 22} ${y - 92}`} fill="#c8ccd4" stroke={OUT} strokeWidth={2.5} strokeLinejoin="round" />
          <path d={`M ${x - 14} ${y - 80} q 10 6 24 -2 M ${x - 12} ${y - 20} q 12 -6 22 4`} stroke="#3a1a5a" strokeWidth={2.5} fill="none" />
        </g>
      );
    case "para":
      return (
        <g transform={`rotate(-20 ${x} ${y})`}>
          <rect x={x - 40} y={y - 46} width={80} height={40} rx={3} fill="#7ab88a" stroke={OUT} strokeWidth={2.5} />
          <circle cx={x} cy={y - 26} r={10} fill="none" stroke="#3a7a4a" strokeWidth={2} />
          <text x={x - 30} y={y - 12} fontFamily="Arial" fontSize={10} fontWeight={800} fill="#2a5a3a">50</text>
        </g>
      );
    case "kagit_top":
      // buruşturulmuş sözleşme: avuçta düzensiz kâğıt topu
      return (
        <g>
          <path d={`M ${x - 30} ${y - 4} L ${x - 20} ${y - 34} L ${x + 4} ${y - 40} L ${x + 28} ${y - 26} L ${x + 34} ${y + 2} L ${x + 22} ${y + 28} L ${x - 6} ${y + 34} L ${x - 28} ${y + 20} Z`} fill="#e8e2d0" stroke={OUT} strokeWidth={3.5} strokeLinejoin="round" />
          <path d={`M ${x - 18} ${y - 20} L ${x + 2} ${y - 4} L ${x + 22} ${y - 14} M ${x + 2} ${y - 4} L ${x - 4} ${y + 22} M ${x - 22} ${y + 8} L ${x - 4} ${y + 2}`} stroke="#b8b0a0" strokeWidth={2.5} fill="none" />
        </g>
      );
    case "sozlesme":
      // Zenith anlaşma taslağı (kapak): lacivert Z halkası, başlık, tutar çizgisi, imza alanları
      return (
        <g transform={`rotate(-6 ${x} ${y})`}>
          <rect x={x - 46} y={y - 128} width={92} height={128} rx={3} fill="#f8f5ee" stroke={OUT} strokeWidth={3.5} />
          <circle cx={x} cy={y - 108} r={9} fill="none" stroke="#1d2a44" strokeWidth={2.5} />
          <circle cx={x + 7} cy={y - 115} r={2} fill="#c9a24a" />
          <path d={`M ${x - 26} ${y - 90} H ${x + 26}`} stroke="#1d2a44" strokeWidth={3} />
          <path d={`M ${x - 30} ${y - 70} H ${x + 30}`} stroke="#1d2a44" strokeWidth={6} />
          {[0, 1, 2].map((i) => <path key={i} d={`M ${x - 32} ${y - 50 + i * 12} H ${x + (i === 2 ? 8 : 32)}`} stroke="#9aa0b0" strokeWidth={2} />)}
          <path d={`M ${x - 34} ${y - 12} H ${x - 6} M ${x + 6} ${y - 12} H ${x + 34}`} stroke="#1d2a44" strokeWidth={1.5} />
          <path d={`M ${x - 40} ${y - 30} q 20 10 40 0`} stroke="#c8b890" strokeWidth={6} opacity={0.5} fill="none" />
        </g>
      );
    case "mektup":
      return (
        <g>
          <rect x={x - 34} y={y - 52} width={68} height={46} fill="#f3ead6" stroke={OUT} strokeWidth={3.5} />
          <path d={`M ${x - 34} ${y - 52} L ${x} ${y - 26} L ${x + 34} ${y - 52}`} fill="none" stroke={OUT} strokeWidth={3} />
          <circle cx={x} cy={y - 26} r={6} fill="#b33" />
        </g>
      );
    case "canta":
      return (
        <g>
          <path d={`M ${x - 18} ${y + 6} Q ${x} ${y - 30} ${x + 18} ${y + 6}`} fill="none" stroke={OUT} strokeWidth={5} />
          <rect x={x - 46} y={y + 6} width={92} height={74} rx={12} fill="#8a3b3b" stroke={OUT} strokeWidth={SW} />
          <rect x={x - 8} y={y + 24} width={16} height={10} fill="#d9b45a" />
        </g>
      );
    case "cicek":
      return (
        <g>
          <path d={`M ${x} ${y} L ${x - 20} ${y - 80} M ${x} ${y} L ${x + 4} ${y - 90} M ${x} ${y} L ${x + 24} ${y - 76}`} stroke="#3f7a3a" strokeWidth={5} />
          {[
            [-20, -86, "#e2506a"],
            [4, -96, "#f2c14e"],
            [24, -82, "#e2506a"],
          ].map(([dx, dy, c], i) => (
            <circle key={i} cx={x + (dx as number)} cy={y + (dy as number)} r={14} fill={c as string} stroke={OUT} strokeWidth={3} />
          ))}
          <path d={`M ${x - 20} ${y - 10} L ${x + 20} ${y - 10} L ${x + 6} ${y + 24} L ${x - 6} ${y + 24} Z`} fill="#d8c7a8" stroke={OUT} strokeWidth={3} />
        </g>
      );
    case "bicak":
      return (
        <g>
          <rect x={x - 6} y={y - 20} width={12} height={34} rx={3} fill="#3a2a22" stroke={OUT} strokeWidth={3} />
          <path d={`M ${x - 6} ${y - 20} L ${x - 4} ${y - 100} Q ${x + 10} ${y - 60} ${x + 6} ${y - 20} Z`} fill="#d7dde3" stroke={OUT} strokeWidth={3} />
        </g>
      );
    case "anahtar":
      return (
        <g>
          <circle cx={x} cy={y - 30} r={12} fill="none" stroke="#c9a75a" strokeWidth={6} />
          <path d={`M ${x} ${y - 18} L ${x} ${y + 30} M ${x} ${y + 18} l 10 0 M ${x} ${y + 28} l 8 0`} stroke="#c9a75a" strokeWidth={6} />
        </g>
      );
    case "kitap":
      return (
        <g>
          <rect x={x - 40} y={y - 56} width={80} height={60} rx={4} fill="#3b5d8a" stroke={OUT} strokeWidth={3.5} />
          <path d={`M ${x - 30} ${y - 46} H ${x + 30}`} stroke="#d9c38a" strokeWidth={4} />
        </g>
      );
    case "tepsi":
      // metal ilaç tepsisi: kâğıt ilaç kabı + su bardağı (el tepsinin altında)
      return (
        <g>
          <rect x={x - 95} y={y - 24} width={190} height={16} rx={6} fill="#c4ccd2" stroke={OUT} strokeWidth={3.5} />
          <path d={`M ${x - 60} ${y - 24} L ${x - 54} ${y - 52} L ${x - 26} ${y - 52} L ${x - 20} ${y - 24} Z`} fill="#f6f2e8" stroke={OUT} strokeWidth={3} />
          <circle cx={x - 46} cy={y - 56} r={5} fill="#e85a5a" stroke={OUT} strokeWidth={2} />
          <circle cx={x - 34} cy={y - 57} r={5} fill="#f4f4f0" stroke={OUT} strokeWidth={2} />
          <path d={`M ${x + 20} ${y - 24} L ${x + 26} ${y - 74} L ${x + 62} ${y - 74} L ${x + 68} ${y - 24} Z`} fill="#dff0ff" fillOpacity={0.75} stroke={OUT} strokeWidth={3} />
          <path d={`M ${x + 24} ${y - 50} H ${x + 64}`} stroke="#9cc8ec" strokeWidth={3} />
        </g>
      );
    case "ilac":
      // iki parmak arasında hap
      return (
        <g>
          <ellipse cx={x} cy={y - 24} rx={11} ry={6} fill="#e85a5a" stroke={OUT} strokeWidth={2.5} />
          <path d={`M ${x} ${y - 30} V ${y - 18}`} stroke="#ffffff" strokeWidth={2} />
        </g>
      );
    case "pano":
      // ilaç takip panosu (kâğıt + kıskaç)
      return (
        <g>
          <rect x={x - 46} y={y - 120} width={92} height={124} rx={6} fill="#b98a5a" stroke={OUT} strokeWidth={3.5} />
          <rect x={x - 38} y={y - 108} width={76} height={104} fill="#f6f4ee" />
          <rect x={x - 18} y={y - 126} width={36} height={16} rx={4} fill="#9aa4aa" stroke={OUT} strokeWidth={3} />
          {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${x - 28} ${y - 88 + i * 20} H ${x + 26}`} stroke="#9aa0a6" strokeWidth={3} />)}
        </g>
      );
    case "bardak":
      return <path d={`M ${x - 22} ${y - 6} L ${x - 18} ${y - 74} L ${x + 18} ${y - 74} L ${x + 22} ${y - 6} Z`} fill="#dff0ff" fillOpacity={0.8} stroke={OUT} strokeWidth={3} />;
    case "sise":
      // etiketsiz koyu yeşil cam şişe, boynundan tutulur (gövde elin altında sarkar); dipte biraz sıvı
      return (
        <g>
          <path d={`M ${x - 9} ${y - 30} L ${x - 9} ${y + 6} Q ${x - 24} ${y + 16} ${x - 24} ${y + 34} L ${x - 24} ${y + 118} Q ${x} ${y + 126} ${x + 24} ${y + 118} L ${x + 24} ${y + 34} Q ${x + 24} ${y + 16} ${x + 9} ${y + 6} L ${x + 9} ${y - 30} Z`} fill="#2f5a2a" fillOpacity={0.88} stroke={OUT} strokeWidth={3} />
          <path d={`M ${x - 22} ${y + 92} L ${x - 22} ${y + 117} Q ${x} ${y + 124} ${x + 22} ${y + 117} L ${x + 22} ${y + 92} Z`} fill="#6a4a14" opacity={0.55} />
          <path d={`M ${x - 14} ${y + 36} L ${x - 14} ${y + 100}`} stroke="#ffffff" strokeOpacity={0.3} strokeWidth={4} strokeLinecap="round" />
        </g>
      );
    case "ahize":
      // telefon ahizesi: el ortadan tutar; üst uç (kulaklık) kulağa, alt uç (mikrofon) ağza doğru; kıvrık kablo aşağı sarkar
      return (
        <g transform={`translate(${AHIZE_DX} 0) rotate(${AHIZE_ROT} ${x} ${y})`}>
          <path d={`M ${x - 6} ${y - 70} Q ${x - 16} ${y - 5} ${x - 6} ${y + 62}`} stroke={OUT} strokeWidth={30} strokeLinecap="round" fill="none" />
          <path d={`M ${x - 6} ${y - 70} Q ${x - 16} ${y - 5} ${x - 6} ${y + 62}`} stroke="#d8d4c8" strokeWidth={22} strokeLinecap="round" fill="none" />
          <ellipse cx={x - 2} cy={y - 78} rx={22} ry={15} fill="#c8c2b2" stroke={OUT} strokeWidth={3.5} />
          <ellipse cx={x - 2} cy={y + 70} rx={22} ry={15} fill="#c8c2b2" stroke={OUT} strokeWidth={3.5} />
          <path d={`M ${x - 2} ${y + 84} q 12 18 0 30 q -12 12 0 26 q 12 14 0 28 q -12 14 0 30`} stroke="#5a564c" strokeWidth={4} fill="none" />
        </g>
      );
    case "fener":
      return (
        <g>
          <path d={`M ${x + 10} ${y - 20} L ${x + 420} ${y - 220} L ${x + 420} ${y + 200} Z`} fill="#fff6d0" opacity={0.16} />
          <rect x={x - 12} y={y - 30} width={44} height={22} rx={6} fill="#2a2a2e" stroke={OUT} strokeWidth={3} transform={`rotate(-8 ${x} ${y})`} />
          <rect x={x + 30} y={y - 34} width={10} height={30} rx={3} fill="#fff6d0" transform={`rotate(-8 ${x} ${y})`} />
        </g>
      );
    case "telsiz":
      return (
        <g>
          <rect x={x - 16} y={y - 78} width={32} height={74} rx={6} fill="#1c1c1e" stroke={OUT} strokeWidth={3} />
          <rect x={x - 10} y={y - 70} width={20} height={14} fill="#5a8a5a" />
          <path d={`M ${x + 8} ${y - 78} l 0 -40`} stroke="#1c1c1e" strokeWidth={6} strokeLinecap="round" />
        </g>
      );
    case "sopa":
      return (
        <g transform={`rotate(-12 ${x} ${y})`}>
          <path d={`M ${x - 6} ${y - 260} L ${x + 6} ${y - 258} L ${x + 10} ${y + 300} L ${x - 2} ${y + 302} Z`} fill="#7a5530" stroke={OUT} strokeWidth={3} />
          <path d={`M ${x - 2} ${y - 120} l -16 -24 M ${x + 4} ${y + 80} l 14 -20`} stroke="#7a5530" strokeWidth={5} />
        </g>
      );
    case "slime":
      return <SlimeProp x={x} y={y} />;
    case "tesbih":
      // tesbih: elden sarkan halka; taneler minik kırmızı mantar düğme biçiminde (ipucu), püskül
      return (
        <g>
          <path d={`M ${x - 8} ${y + 6} Q ${x - 30} ${y + 90} ${x} ${y + 120} Q ${x + 30} ${y + 90} ${x + 8} ${y + 6}`} stroke="#3a2a20" strokeWidth={1.5} fill="none" />
          {new Array(13).fill(0).map((_, i) => {
            const u = i / 12;
            const px = i < 7 ? x - 8 - 22 * Math.sin(u * Math.PI * 1.08) : x + 8 + 22 * Math.sin((1 - u) * Math.PI * 1.08);
            const py = y + 10 + 108 * Math.sin(Math.min(1, (i < 7 ? u : 1 - u) * 1.85) * Math.PI / 2);
            return <g key={i}><ellipse cx={px} cy={py + 2} rx={6.5} ry={3.5} fill="#f2f2ee" stroke={OUT} strokeWidth={1.2} /><ellipse cx={px} cy={py - 1} rx={5} ry={4} fill="#e2202e" stroke={OUT} strokeWidth={1.2} /></g>;
          })}
          <path d={`M ${x} ${y + 120} l 0 14 M ${x - 4} ${y + 134} l -2 22 M ${x} ${y + 134} l 0 24 M ${x + 4} ${y + 134} l 2 22`} stroke="#c9a24a" strokeWidth={3} strokeLinecap="round" />
        </g>
      );
    case "kolonya":
      // kolonya şişesi (etiketsiz, limon sarısı), kırmızı kapak
      return (
        <g>
          <path d={`M ${x - 16} ${y - 4} L ${x - 16} ${y - 62} Q ${x - 16} ${y - 74} ${x - 6} ${y - 78} L ${x - 6} ${y - 90} L ${x + 6} ${y - 90} L ${x + 6} ${y - 78} Q ${x + 16} ${y - 74} ${x + 16} ${y - 62} L ${x + 16} ${y - 4} Z`} fill="#fff6b0" fillOpacity={0.85} stroke={OUT} strokeWidth={3} />
          <rect x={x - 8} y={y - 104} width={16} height={16} rx={4} fill="#e2202e" stroke={OUT} strokeWidth={2.5} />
          <path d={`M ${x - 10} ${y - 50} H ${x + 10}`} stroke="#e8d070" strokeWidth={6} />
        </g>
      );
    case "telefon_arka":
      // Kırmızı Düğme: dikey tutulan telefon, ARKASI kameraya dönük (ekran görünmez); kenarlardan ekran ışığı taşar
      return (
        <g>
          <defs><radialGradient id="tfArkaHale"><stop offset="0" stopColor="#cfe6ff" stopOpacity={0.45} /><stop offset="1" stopColor="#cfe6ff" stopOpacity={0} /></radialGradient></defs>
          <ellipse cx={x} cy={y - 50} rx={70} ry={80} fill="url(#tfArkaHale)" />
          <rect x={x - 22} y={y - 92} width={44} height={86} rx={9} fill="#3a3f48" stroke={OUT} strokeWidth={3.5} />
          <rect x={x - 17} y={y - 86} width={18} height={24} rx={6} fill="#22262c" stroke={OUT} strokeWidth={2} />
          <circle cx={x - 8} cy={y - 80} r={3.4} fill="#0e1014" stroke="#6a7080" strokeWidth={1} />
          <circle cx={x - 8} cy={y - 68} r={3.4} fill="#0e1014" stroke="#6a7080" strokeWidth={1} />
          <path d={`M ${x + 22} ${y - 86} V ${y - 12}`} stroke="#cfe6ff" strokeWidth={2.5} opacity={0.8} />
        </g>
      );
    case "kalem":
      return (
        <g transform={`rotate(-35 ${x} ${y})`}>
          <rect x={x - 5} y={y - 78} width={10} height={80} rx={3} fill="#1e2430" stroke={OUT} strokeWidth={2.5} />
          <rect x={x - 5} y={y - 78} width={10} height={14} fill="#c9a75a" />
        </g>
      );
    default:
      return null;
  }
};

/* ------------------------------ main ------------------------------ */
export type CharacterProps = {
  look: Look;
  pose?: Pose;
  /** pixel height of a full adult (1000 units) */
  size?: number;
  style?: React.CSSProperties;
  /** mirror the whole character horizontally */
  flip?: boolean;
};

/** 7/24 B5 p2 (opt-in): iki el ağzın üstünde (sağ el altta, sol el üstte; parmaklar yukarı-içe), bilekte kazak manşeti.
 *  Baş grubunun içinde çizilir: nefes ve baş salınımıyla birlikte hareket eder. k: 0..1 (eller aşağıdan gelir) */
const AgizKapaEller: React.FC<{ look: Look; k: number; dx: number; titre: number; tek?: "sag" | "sol" }> = ({ look, k, dx, titre, tek }) => {
  const kk = Math.max(0, Math.min(1, k));
  const e = kk * kk * (3 - 2 * kk);
  const yOff = (1 - e) * 60;
  const sleeve = sleeveColor(look);
  const hand = (side: 1 | -1, x: number, y: number, rot: number) => (
    <g transform={`translate(${x} ${y + yOff}) rotate(${rot + titre * 1.6 * side}) scale(0.92)`}>
      {/* bilek + manşet (önkol kadraj altından gelir) */}
      <path d="M -22 26 L -26 96 L 26 96 L 22 26 Z" fill={look.skin} stroke={OUT} strokeWidth={3.5} />
      <path d="M -30 58 Q 0 66 30 58 L 34 120 L -34 120 Z" fill={sleeve} stroke={OUT} strokeWidth={3.5} strokeLinejoin="round" />
      <path d="M -28 66 Q 0 74 28 66" stroke="#000" strokeOpacity={0.18} strokeWidth={4} fill="none" />
      {/* avuç + dört parmak (uçlar yuvarlak) */}
      <path d="M -31 32 L -32 -4 Q -33 -40 -24 -44 Q -16 -47 -12 -36 Q -9 -52 0 -52 Q 9 -52 11 -40 Q 16 -50 23 -46 Q 31 -41 32 -22 L 31 32 Q 0 42 -31 32 Z" fill={look.skin} stroke={OUT} strokeWidth={3.5} strokeLinejoin="round" />
      <path d="M -12 -34 L -12 -6 M 11 -38 L 10 -8 M -1 -48 L -1 -10" stroke={OUT} strokeWidth={2.4} strokeOpacity={0.55} fill="none" strokeLinecap="round" />
      <path d="M -26 10 Q 0 18 26 8" stroke={look.skinShade} strokeWidth={5} fill="none" opacity={0.6} />
      {/* başparmak (iç yanda) */}
      <path d={`M ${30 * side} 14 Q ${46 * side} 0 ${40 * side} -18 Q ${34 * side} -26 ${28 * side} -14 Z`} fill={look.skin} stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
    </g>
  );
  return (
    <g opacity={kk < 0.5 ? 0 : 1}>
      {tek === "sag" ? hand(-1, 212 + dx * 1.05, 290, -18) : tek === "sol" ? hand(1, 188 + dx * 1.05, 286, 18) : (
        <>
          {hand(1, 172 + dx * 1.05, 282, 30)}
          {hand(-1, 228 + dx * 1.05, 292, -30)}
        </>
      )}
    </g>
  );
};

/** 7/24 B6 (opt-in): ağlama ağzı. o = açıklık 0..1. Köşeler aşağı çekik, üst dudak gergin, alt dudak titrer;
 *  açıkken üst dişler ve dil görünür; çenede ağlama buruşukluğu. */
const AglaAgiz: React.FC<{ o: number; cx: number; cy: number; frame: number; titre: number }> = ({ o, cx, cy, frame, titre }) => {
  const tr = Math.sin(frame * 2.6) * 1.8 * titre + Math.sin(frame * 4.1) * 0.9 * titre;
  const w = 17 + 6 * o;
  const kY = cy + 8 + 3 * o; // köşeler
  const ust = cy - 3 - 2 * o;
  const alt = cy + 10 + 30 * o + tr;
  const lip = "#c4605f";
  if (o < 0.1) {
    // kapalı, titreyen, aşağı kıvrık ağız (ağlamayı tutmaya çalışır)
    return (
      <g>
        <path d={`M ${cx - w} ${kY} Q ${cx - w * 0.45} ${cy - 3 + tr * 0.5} ${cx} ${cy + 1} Q ${cx + w * 0.45} ${cy - 3 - tr * 0.5} ${cx + w} ${kY}`} fill="none" stroke={OUT} strokeWidth={4.5} strokeLinecap="round" />
        <path d={`M ${cx - 8} ${cy + 26} Q ${cx} ${cy + 30} ${cx + 8} ${cy + 26}`} fill="none" stroke={OUT} strokeWidth={2.2} opacity={0.35} strokeLinecap="round" />
      </g>
    );
  }
  return (
    <g>
      <path d={`M ${cx - w} ${kY} Q ${cx - w * 0.55} ${ust - 2} ${cx} ${ust} Q ${cx + w * 0.55} ${ust - 2} ${cx + w} ${kY} Q ${cx + w * 0.8} ${alt - 2} ${cx} ${alt} Q ${cx - w * 0.8} ${alt - 2} ${cx - w} ${kY} Z`} fill="#5e2324" stroke={OUT} strokeWidth={4} strokeLinejoin="round" />
      {o > 0.22 ? <path d={`M ${cx - w * 0.72} ${kY - 4} Q ${cx} ${ust - 1} ${cx + w * 0.72} ${kY - 4} L ${cx + w * 0.62} ${kY - 1} Q ${cx} ${ust + 6} ${cx - w * 0.62} ${kY - 1} Z`} fill="#fffaf2" /> : null}
      {o > 0.35 ? <path d={`M ${cx - w * 0.5} ${alt - 2} Q ${cx} ${alt - 12 * o} ${cx + w * 0.5} ${alt - 2} Z`} fill="#d9777a" /> : null}
      <path d={`M ${cx - w * 0.7} ${alt + 2} Q ${cx} ${alt + 7} ${cx + w * 0.7} ${alt + 2}`} fill="none" stroke={lip} strokeWidth={3.2} strokeLinecap="round" opacity={0.75} />
      {/* çenede ağlama buruşukluğu ve ağız köşesinden inen çizgiler */}
      <path d={`M ${cx - 9} ${alt + 14} Q ${cx} ${alt + 19} ${cx + 9} ${alt + 14}`} fill="none" stroke={OUT} strokeWidth={2.2} opacity={0.3} strokeLinecap="round" />
      <path d={`M ${cx - w - 2} ${kY + 2} q -4 8 -2 16 M ${cx + w + 2} ${kY + 2} q 4 8 2 16`} fill="none" stroke={OUT} strokeWidth={2.2} opacity={0.28} strokeLinecap="round" />
    </g>
  );
};

/** 7/24 B6 (opt-in): hıçkırık ritmi. Döngü ~1,75 sn: 2-3 hızlı içe çekiş (spaz), sonra uzun titrek veriş (ver).
 *  Dışarıdan da çağrılır (sarılmada omuz noktası rig'le birlikte oynasın diye). */
export const hickirDurum = (frame: number, fps: number, seed: number, k: number, faz = 0): { spaz: number; ver: number; omzY: number } => {
  if (k <= 0) return { spaz: 0, ver: 0, omzY: 0 };
  const P = 1.75;
  const tt = frame / fps + faz + seed * 0.37;
  const c = Math.floor(tt / P);
  const u = tt - c * P;
  const n = random(`hc${seed}-${c}`) < 0.45 ? 2 : 3;
  let spaz = 0;
  for (let i = 0; i < n; i++) {
    const d = u - i * 0.17;
    if (d >= 0) spaz = Math.max(spaz, Math.exp(-d * 15) * Math.min(1, d / 0.035));
  }
  const v0 = n * 0.17 + 0.06;
  const ver = (u > v0 ? Math.sin(Math.min(1, (u - v0) / (P - v0)) ** 0.7 * Math.PI) : 0) * k;
  spaz *= k;
  return { spaz, ver, omzY: 15 * spaz + 2.6 * ver * Math.sin(frame * 2.3) };
};

/** 7/24 B10: hayalet yüzü: ceset beyazının üstüne çürüme lekeleri, çökük göz çukurları, çene altında gri-yeşil gölge */
const HayaletYuz: React.FC<{ ten: number; dx: number; facePath: string; uid: string }> = ({ ten, dx, facePath, uid }) => {
  const c = Math.max(0, Math.min(1, (ten - 0.35) / 0.65));
  return (
    <g>
      <defs><clipPath id={`${uid}hy`}><path d={facePath} /></clipPath><filter id={`${uid}hyb`}><feGaussianBlur stdDeviation="4" /></filter></defs>
      <g clipPath={`url(#${uid}hy)`}>
        <path d={facePath} fill="#e6ecef" opacity={0.35 * ten} />
        {[160, 240].map((x) => <ellipse key={x} cx={x + dx} cy={202} rx={38} ry={30} fill="#2c2a3e" opacity={0.42 * ten} filter={`url(#${uid}hyb)`} />)}
        <g filter={`url(#${uid}hyb)`} opacity={c}>
          <ellipse cx={142 + dx} cy={268} rx={26} ry={18} fill="#7d8f7a" opacity={0.55} />
          <ellipse cx={262 + dx} cy={128} rx={20} ry={14} fill="#7a6a88" opacity={0.45} />
          <ellipse cx={252 + dx} cy={276} rx={16} ry={22} fill="#6f7f6c" opacity={0.5} />
          <ellipse cx={176 + dx} cy={116} rx={14} ry={9} fill="#8a8a70" opacity={0.4} />
          <path d={`M 120 250 Q 200 330 280 250 L 280 330 L 120 330 Z`} fill="#5f6e74" opacity={0.35} />
        </g>
        <g opacity={c} stroke="#4a4a5a" strokeWidth={1.4} fill="none">
          <path d={`M ${138 + dx} 258 l 6 6 l -3 7 M ${258 + dx} 120 l -5 6 l 4 5`} />
        </g>
      </g>
    </g>
  );
};
/** 7/24 B10: su altındaymış gibi yukarı süzülen saç telleri (başın arkasında) */
const SacYuz: React.FC<{ look: Look; dx: number; frame: number; k: number }> = ({ look, dx, frame, k }) => (
  <g strokeLinecap="round" fill="none">
    {[[104, 196, -1], [116, 140, -1], [140, 104, -1], [176, 88, -1], [214, 86, 1], [252, 100, 1], [284, 134, 1], [298, 190, 1], [90, 250, -1], [310, 250, 1]].map(([x0, y0, sd], i) => {
      const L = (130 + (i % 4) * 34) * k;
      const ph = frame * 0.055 + i * 1.3;
      const x1 = x0 + dx + sd * (34 + 30 * Math.sin(ph)) * k, y1 = y0 - L * 0.4;
      const x2 = x0 + dx + sd * (20 + 46 * Math.sin(ph + 1.4)) * k, y2 = y0 - L * 0.78;
      const x3 = x0 + dx + sd * (60 + 40 * Math.sin(ph + 2.3)) * k, y3 = y0 - L * 1.05;
      const d = `M ${x0 + dx} ${y0} C ${x1} ${y1} ${x2} ${y2} ${x3} ${y3}`;
      return (
        <g key={i}>
          <path d={d} stroke={OUT} strokeWidth={12 - (i % 3) * 2} />
          <path d={d} stroke={i % 2 ? look.hair.shade : look.hair.color} strokeWidth={7.5 - (i % 3) * 1.5} />
        </g>
      );
    })}
  </g>
);

/**
 * GÖVDE HAREKETİ (tek kaynak): yürüyüş/koşu zıplaması, omuz silkme/düşme, hıçkırık, kahkaha, yaş/boy ölçeği,
 * diz çökme, yere oturma, sendeleme. Character bunu kullanır; dışarıda çizilen IK kollar da omuz noktasını
 * buradan alır (omuzRig), böylece kol gövdeden asla kopmaz.
 */
export const govdeHareket = (look: Look, pose: Pose, frame: number, fps: number) => {
  const seed = pose.seed ?? look.name.length * 7;
  const age = AGE[look.age];
  const kilo = Math.max(0, Math.min(1, look.kilo ?? 0));
  const wx = BUILD[look.build] * (1 + 0.14 * kilo) * (look.omuzEn ?? 1);
  const hikK = pose.hik !== undefined && pose.hik > 0 ? Math.min(1, pose.hik / 0.28) ** 0.6 * (1 - 0.45 * Math.max(0, Math.min(1, (pose.hik - 0.75) / 0.25))) : 0;
  const hcK = Math.max(0, Math.min(1, pose.hickir ?? 0));
  const { spaz: hcSpaz, ver: hcVer } = hickirDurum(frame, fps, seed, hcK, pose.hickirFaz ?? 0);
  const walking = pose.body === "walk", running = pose.body === "kos";
  const runPh = running ? pose.kosPh ?? ((frame + (pose.kosFaz ?? 0)) * 2 * Math.PI) / (0.6 * fps) : 0;
  const runU = Math.sin(runPh);
  const bob = walking ? Math.abs(Math.cos(frame / 4)) * -3 : running ? -18 * Math.abs(Math.cos(runPh)) + 6 : 0;
  const sk = pose.sendeleK;
  const sLean = sk !== undefined && sk > 0 && sk < 1 ? Math.sin(Math.PI * sk) * (1 - 0.3 * sk) : 0;
  const kah = pose.kahkaha ? Math.min(1, pose.kahkaha) * Math.abs(Math.sin(frame * 0.95)) : 0;
  const omzY = 14 * hikK + 7 * kah - 12 * Math.min(1, pose.omuzDus ?? 0) + 10 * Math.max(0, Math.min(1, pose.omuzKalk ?? 0)) + 15 * hcSpaz + 2.6 * hcVer * Math.sin(frame * 2.3);
  const dizK = pose.body === "sit" || pose.body === "walk" ? 0 : Math.max(0, Math.min(1, pose.diz ?? 0));
  const diz2 = pose.body === "sit" || pose.body === "walk" ? 0 : Math.max(0, Math.min(1, (pose.diz ?? 0) - 1));
  const syB = age.sy * (look.boy ?? 1);
  const yerK = Math.max(0, Math.min(1, pose.yerOtur ?? 0));
  const groundShift = 680 * (1 - syB) + 185 * dizK + 95 * diz2 + 345 * yerK;
  const bodyT = `translate(200 300) scale(${age.sx} ${syB}) translate(-200 -300)${running ? ` rotate(${2.4 * runU} 200 600)` : ""}${sLean > 0 ? ` translate(0 ${24 * sLean}) rotate(${-13 * sLean} 200 980)` : ""}`;
  return { seed, age, kilo, wx, hikK, hcK, hcSpaz, hcVer, walking, running, runPh, runU, bob, sLean, kah, omzY, dizK, diz2, syB, yerK, groundShift, bodyT, shoulderOff: 72 * wx };
};

/** Omzun (kol ekleminin) rig koordinatı (viewBox 400x1000): Arm'ın çizildiği dönüşüm zinciri birebir uygulanır. */
export const omuzRig = (look: Look, pose: Pose, frame: number, fps: number, side: "l" | "r", flip?: boolean): [number, number] => {
  const g = govdeHareket(look, pose, frame, fps);
  const rot = (p: [number, number], a: number, c: [number, number]): [number, number] => { const r = (a * Math.PI) / 180, dx = p[0] - c[0], dy = p[1] - c[1]; return [c[0] + dx * Math.cos(r) - dy * Math.sin(r), c[1] + dx * Math.sin(r) + dy * Math.cos(r)]; };
  let p: [number, number] = [side === "l" ? 200 - g.shoulderOff : 200 + g.shoulderOff, 352 - g.omzY];
  if (g.sLean > 0) { p = rot(p, -13 * g.sLean, [200, 980]); p = [p[0], p[1] + 24 * g.sLean]; }
  if (g.running) p = rot(p, 2.4 * g.runU, [200, 600]);
  p = [200 + (p[0] - 200) * g.age.sx, 300 + (p[1] - 300) * g.syB];
  p = [p[0], p[1] + g.groundShift + g.bob];
  return flip ? [400 - p[0], p[1]] : p;
};

export const Character: React.FC<CharacterProps> = ({ look, pose = {}, size = 1000, style, flip }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const seed = pose.seed ?? look.name.length * 7;
  const emo = pose.emotion ?? "notr";
  // 7/24 B5: nefes çekme (hıığğ): hızlı içe çekiş, kısa tutma, yarım bırakma
  const GH = govdeHareket(look, pose, frame, fps);
  const hikK = GH.hikK;
  // B17 P2 (GENEL): yumuşak duygu geçişi (pozdan poza atlama yok)
  const face00 = pose.duyguOnce && pose.duyguK !== undefined && pose.duyguK < 1 ? yuzKaristir(EMOTION_FACE[pose.duyguOnce], EMOTION_FACE[emo], pose.duyguK) : EMOTION_FACE[emo];
  // 7/24 B6 (opt-in): hıçkırarak ağlama. Döngü ~1,75 sn: 2-3 hızlı içe çekiş (spazm), sonra uzun, titrek veriş.
  const hcK = GH.hcK, hcSpaz = GH.hcSpaz, hcVer = GH.hcVer;
  const face0 = hcK > 0 ? { ...face00, browInner: face00.browInner + 7 * hcK + 4 * hcSpaz, browOuter: face00.browOuter - 3 * hcK, browLift: face00.browLift - 2 * hcSpaz } : face00;
  const face = hikK > 0 ? { ...face0, eyeOpen: face0.eyeOpen + 0.28 * hikK, browLift: face0.browLift - 8 * hikK, browInner: face0.browInner + 4 * hikK } : face0;
  const blink0 = useBlink(seed);
  const blink = pose.kirpmaz ? 0 : blink0;
  const age = AGE[look.age];
  const kilo = Math.max(0, Math.min(1, look.kilo ?? 0));
  const wx = GH.wx;
  const male = look.gender === "m";
  const skin = look.skin;
  const out = look.outfit;

  // --- motion ---
  const breathAmt = pose.breath ?? (emo === "korkmus" || emo === "ofkeli" || emo === "agliyor" ? 2 : 1);
  const breathSpeed = breathAmt > 1.5 ? 9 : 22;
  const nk = Math.max(0, Math.min(1, pose.nefesKesik ?? 0));
  // B17 P2: kesik nefes: içe çekiş üç küçük sarsıntıda (0..0,6 evre), veriş yavaş ve titrek; döngü ~1,1 sn
  const kesikV = (() => {
    if (nk <= 0) return 0;
    const ph = (((frame + seed * 13) / fps) / 1.1) % 1;
    const sst = (x: number) => x * x * (3 - 2 * x);
    if (ph < 0.6) { const i = Math.floor(ph / 0.2), f = (ph % 0.2) / 0.2; return (i + sst(Math.min(1, f * 2.4))) / 3; }
    return 1 - sst((ph - 0.6) / 0.4) + 0.04 * Math.sin(frame * 2.1);
  })();
  const breathe = (1 - nk) * Math.sin((frame + seed * 13) / breathSpeed) * 0.01 * breathAmt + nk * (kesikV - 0.5) * 2 * 0.0095 * breathAmt;
  const titre = Math.max(0, Math.min(1, pose.titre ?? 0));
  const titreR = titre * (0.55 * Math.sin(frame * 2.31 + seed) + 0.35 * Math.sin(frame * 3.73 + seed * 2) + 0.2 * Math.sin(frame * 5.9));
  const sobbing = emo === "agliyor" ? Math.max(0, Math.sin(frame / 4)) * 3 : 0;
  const sway = Math.sin((frame + seed * 7) / 40) * 1.2;
  const walking = pose.body === "walk";
  const walkPhase = walking ? Math.sin(frame / 4) : 0;   // B13: adım temposu biraz hızlı (ayak kayması azalır)
  // koşu: döngü 0.6 sn (iki adım); basışta gövde aşağı, havada yukarı
  const running = pose.body === "kos";
  const runPh = running ? pose.kosPh ?? ((frame + (pose.kosFaz ?? 0)) * 2 * Math.PI) / (0.6 * fps) : 0;
  const runU = Math.sin(runPh);
  const bob = GH.bob;

  // --- face state ---
  const yaw = pose.yaw ?? 0;
  // güçlü dönüş (|yaw| > 0.6): yüz hatları belirgin biçimde yana kayar (omuz üstünden bakış)
  const strong = Math.sign(yaw) * Math.max(0, Math.abs(yaw) - 0.6);
  const dx = yaw * 24 + strong * 70;
  const lookX = pose.lookX ?? yaw * 0.6;
  const tk = Math.max(0, Math.min(1, pose.taklit ?? 0));
  const tkK = Math.max(tk, Math.min(1, pose.tekKas ?? 0));
  const tek = Math.max(0, Math.min(1, pose.tekKas ?? 0));   // tek kaş ek abartısı: kalkan kaş daha yüksek ve kemerli, inen kaş daha çatık   // kaş asimetrisi (taklit ya da tek kaş)
  const lookY = (pose.lookY ?? 0) + 0.3 * (pose.yutkun !== undefined && pose.yutkun > 0 && pose.yutkun < 1 ? Math.sin(Math.PI * pose.yutkun) : 0);
  const eyeOpenBase = (look.agirKapak ? 0.84 : 1) * face.eyeOpen * (1 - Math.max(blink, pose.eyesClosed ?? 0, hcK > 0 ? 0.48 * hcK + 0.4 * hcSpaz + 0.14 * hcVer : 0));
  const time = pose.speech ? (pose.speech.t ?? (frame - pose.speech.from) / fps) : -1;
  let vis: Viseme | null = pose.speech ? currentViseme(pose.speech.cues, time) : null;
  if (!vis && pose.talk && pose.talk.some(([a, b]) => frame >= a && frame < b)) {
    const opts: Viseme[] = ["A", "E", "L", "O", "M", "I", "L", "A"];
    vis = opts[Math.floor(random(`t-${seed}-${Math.floor(frame / 3)}`) * opts.length)];
  }
  const yk = pose.yutkun !== undefined && pose.yutkun > 0 && pose.yutkun < 1 ? Math.sin(Math.PI * pose.yutkun) : 0;
  const amp = (pose.agizAmp ?? 1) * (emo === "dehset" ? 1.45 : emo === "dehsetGercek" ? 1.3 : emo === "ofkeli" || emo === "korkmus" || emo === "sok" ? 1.25 : emo === "uzgun" || emo === "yorgun" ? 0.8 : 1);
  const browColor = look.kasRenk ? look.kasRenk : look.yakisikli ? look.hair.shade : look.age === "old" && !["hijab"].includes(look.hair.style) ? "#7d746c" : look.hair.style === "hijab" ? "#4a3428" : look.hair.color;

  // --- arms ---
  const g = GESTURES[pose.gesture ?? "rest"] ?? GESTURES.rest;
  const armL: FullArm = { ...g.L, ...(pose.armL ?? {}) };
  const armR: FullArm = { ...g.R, ...(pose.armR ?? {}) };
  if (pose.gesture === "elSalla") armR.fore += Math.sin(frame / 3) * 18;
  if (pose.gesture === "cagir") { const c = Math.sin(frame / 3.2); armL.fore += 22 * c; armL.upper += 4 * c; }
  if (pose.gesture === "krem") { armR.fore += Math.sin(frame / 2.4) * 5; armR.upper += Math.sin(frame / 2.4 + 1.2) * 3; }
  if (pose.gesture === "kafaKasi") armR.fore += Math.sin(frame / 1.7) * 9;
  if (pose.gesture === "gobekKasi") { armL.fore += Math.sin(frame / 1.9) * 8; armL.upper += Math.sin(frame / 1.9 + 0.8) * 3; }
  if (pose.gesture === "slime") { const c = Math.sin(frame / 7); armL.upper += 6 * c; armR.upper -= 6 * c; armL.fore -= 6 * c; armR.fore += 6 * c; }
  if (pose.gesture === "okşa") armL.upper += Math.sin(frame / 5) * 5;
  if (pose.gesture === "havaImzaSol") { const st = Math.floor(frame / 7); armR.fore += (random(`hs${st}`) - 0.5) * 16; armR.upper += (random(`hu${st}`) - 0.5) * 8; }
  if (pose.gesture === "havaImza") { armL.fore += Math.sin(frame / 2.2) * 9 + Math.sin(frame / 5.3) * 5; armL.upper += Math.cos(frame / 3.1) * 5; }
  if (pose.gesture === "raf") { armR.fore += Math.sin(frame / 4) * 12; armR.upper += Math.sin(frame / 6) * 6; armL.fore += Math.cos(frame / 5) * 9; }
  // önlük çıkarma (B4): giymenin tersi + başın üstünde at kuyruğuna takılma (iki sert çekiş) + kurtulma
  const oc = pose.onlukCikar;
  let takil = 0, cekis = 0;
  let onlCik: number | undefined;
  if (oc !== undefined) {
    const k = Math.max(0, Math.min(1, oc));
    if (k < 0.15) onlCik = 1 - 0.28 * (k / 0.15);
    else if (k < 0.3) onlCik = 0.72 - 0.16 * ((k - 0.15) / 0.15);
    else if (k < 0.75) {
      takil = Math.min(1, (k - 0.3) / 0.05);
      const j = (k - 0.3) / 0.45; // iki çekiş
      cekis = Math.max(0, Math.sin(j * Math.PI * 2 * 2 - 0.4)) ** 2;
      onlCik = 0.56 - 0.03 * cekis;
    } else if (k < 0.85) { takil = 1 - (k - 0.75) / 0.1; onlCik = 0.53 - 0.09 * ((k - 0.75) / 0.1); }
    else onlCik = 0.44 - 0.19 * ((k - 0.85) / 0.15);
  }
  // önlük giyme: kollar ara pozlarla akar (elde katlı → başın üstüne → boyna geçirir → arkadan bağlar)
  const onl = onlCik ?? pose.onluk;
  if (onl !== undefined && onl < 1) {
    const K: [number, FullArm][] = [
      [0, { upper: 12, fore: -62, ul: 0.8 }], [0.26, { upper: 12, fore: -62, ul: 0.8 }], [0.44, { upper: 162, fore: -16, ul: 1 }],
      [0.56, { upper: 162, fore: -16, ul: 1 }], [0.72, { upper: 38, fore: -112, ul: 0.8 }], [0.86, { upper: -14, fore: 26, ul: 0.9, fl: 0.55 }], [1, { upper: 6, fore: 0, ul: 1 }],
    ];
    let i = 0;
    while (i < K.length - 2 && onl > K[i + 1][0]) i++;
    const [a0, A] = K[i], [a1, B] = K[i + 1];
    const u = Math.max(0, Math.min(1, (onl - a0) / Math.max(1e-6, a1 - a0)));
    const e = u * u * (3 - 2 * u);
    const mix = (x?: number, y?: number) => (x ?? 1) + ((y ?? 1) - (x ?? 1)) * e;
    const arm: FullArm = { upper: A.upper + (B.upper - A.upper) * e, fore: A.fore + (B.fore - A.fore) * e, ul: mix(A.ul, B.ul), fl: mix(A.fl, B.fl) };
    Object.assign(armL, arm);
    Object.assign(armR, arm);
  }
  if (cekis > 0) { armL.upper -= 14 * cekis; armR.upper -= 14 * cekis; armL.fore -= 10 * cekis; armR.fore -= 10 * cekis; }
  // yere çarpma (sağ el, elde prop): hazırlıkta kol başın üstüne kalkar, çarpmada aşağı iner
  const ya = pose.yereAt;
  let propGizle = false;
  if (ya !== undefined && ya > -0.5) {
    const kf: [number, number, number][] = [[-0.5, -4, -78], [-0.08, 150, -38], [0.0, 120, -20], [0.12, 12, -6], [0.5, 6, 0]];
    let i = 0;
    while (i < kf.length - 2 && ya > kf[i + 1][0]) i++;
    const [t0, u0, f0] = kf[i], [t1, u1, f1] = kf[i + 1];
    const e = Math.max(0, Math.min(1, (ya - t0) / (t1 - t0)));
    const ee = e * e * (3 - 2 * e);
    armR.upper = u0 + (u1 - u0) * ee; armR.fore = f0 + (f1 - f0) * ee; armR.ul = 1; armR.fl = 1;
    propGizle = ya > 0.04;
  }
  // sendeleme: kollar savrulur
  const sLean = GH.sLean;
  if (sLean > 0) { armL.upper += 70 * sLean; armL.fore -= 30 * sLean; armR.upper += 45 * sLean; armR.fore += 20 * sLean; }
  if (running) {
    // kol pompalama (önden): öne gelen kolun eli göğse çıkar, kısalır (kameraya yaklaşır); geriye giden el kalçaya iner
    // ön kol kameraya döner: kısalır (fl), el gövdenin yanında göğüs hizasına çıkar; gövdenin önünden çaprazlamaz
    Object.assign(armL, { upper: 15 - 5 * runU, fore: -40 - 24 * runU, ul: 0.875 - 0.085 * runU, fl: 0.74 - 0.22 * runU });
    Object.assign(armR, { upper: 15 + 5 * runU, fore: -40 + 24 * runU, ul: 0.875 + 0.085 * runU, fl: 0.74 + 0.22 * runU });
  }
  if (walking) {
    // kollar bacaklarla zıt fazda: sol bacak öne → sağ kol öne (dir işaretleri ters olduğu için iki kola aynı işaret)
    armL.upper += walkPhase * 10;
    armR.upper += walkPhase * 10;
  }
  const shoulderOff = 72 * wx;
  const sleeve = sleeveColor(look);
  const shortSleeve = SHORT_SLEEVES.has(out.type) || !!look.kisaKol;
  const longCoat = LONG_COATS.has(out.type);

  const Arm = ({ side, a: a0 }: { side: "l" | "r"; a: FullArm }) => {
    // gevşek kol: sarkan kol dümdüz cetvel gibi durmaz; dirsek hafifçe bükülür, el uyluğun önüne gelir
    const a = Math.abs(a0.upper) <= 10 && Math.abs(a0.fore) < 0.5 ? { ...a0, fore: -11 } : a0;
    const sx = side === "l" ? 200 - shoulderOff : 200 + shoulderOff;
    const dir = side === "l" ? 1 : -1;
    const ul = 140 * (a.ul ?? 1);
    const fl = 108 * (a.fl ?? 1);
    const ey = 355 + ul;
    const hy = ey + fl;
    // Eklemler yuvarlak uçlu: omuz ve dirsek döndükçe parçalar daima örtüşür (boşluk açılmaz).
    // kilo: kollar kalınlaşır (omuz, dirsek, bilek)
    const AW = 22 * (1 + 0.55 * kilo), EW = 19 * (1 + 0.55 * kilo), HW = 16 * (1 + 0.6 * kilo);
    const upperD = `M ${sx - AW} 352 A ${AW} ${AW} 0 0 1 ${sx + AW} 352 Q ${sx + AW + 2} ${355 + ul * 0.6} ${sx + EW} ${ey} A ${EW} ${EW} 0 0 1 ${sx - EW} ${ey} Q ${sx - AW - 3} ${355 + ul * 0.6} ${sx - AW} 352 Z`;
    const foreD = `M ${sx - EW} ${ey} A ${EW} ${EW} 0 0 1 ${sx + EW} ${ey} L ${sx + HW} ${hy} L ${sx - HW} ${hy} Z`;
    const armFill = shortSleeve ? skin : sleeve;
    const handFill = look.eldiven ?? skin;
    const sivali = !!look.sivali;
    // Çift geçiş: önce iki parçanın dış çizgisi, sonra dolgular → eklemde iç çizgi görünmez, kol tek parça gibi bükülür.
    return (
      <g transform={`rotate(${a.upper * dir} ${sx} 355)`}>
        <path d={upperD} fill={OUT} stroke={OUT} strokeWidth={SW * 2} strokeLinejoin="round" />
        <g transform={`rotate(${a.fore * dir} ${sx} ${ey})`}>
          <path d={foreD} fill={OUT} stroke={OUT} strokeWidth={SW * 2} strokeLinejoin="round" />
        </g>
        <path d={upperD} fill={armFill} />
        {look.kil && shortSleeve ? <g stroke={look.hair.color} strokeWidth={2} opacity={0.5} strokeLinecap="round">{[0.15, 0.3, 0.45, 0.6, 0.75].map((q, i) => <path key={i} d={`M ${sx + (i % 2 ? 6 : -8)} ${355 + ul * q} l ${i % 2 ? 4 : -4} 6`} />)}</g> : null}
        {look.sargi && side === "l" ? <rect x={sx - 27} y={360 + ul * 0.55} width={54} height={30} rx={9} fill="#5f8a3a" stroke={OUT} strokeWidth={3} /> : null}
        {shortSleeve && out.type !== "atlet" && out.type !== "pestamal" && out.type !== "badi" && out.type !== "elbiseSik" && out.type !== "crop" ? (
          <path d={`M ${sx - 24} 352 A 24 24 0 0 1 ${sx + 24} 352 L ${sx + 25} ${355 + ul * 0.45} L ${sx - 25} ${355 + ul * 0.45} Z`} fill={out.top} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
        ) : null}
        <g transform={`rotate(${a.fore * dir} ${sx} ${ey})`}>
          <path d={foreD} fill={sivali ? skin : armFill} />
          {look.kil && shortSleeve ? <g stroke={look.hair.color} strokeWidth={2} opacity={0.55} strokeLinecap="round">{[0.2, 0.35, 0.5, 0.65, 0.8].map((q, i) => <path key={i} d={`M ${sx + (i % 2 ? 5 : -7)} ${ey + (hy - ey) * q} l ${i % 2 ? 4 : -4} 6`} />)}</g> : null}
          {sivali ? <rect x={sx - 21} y={ey - 6} width={42} height={22} rx={6} fill={sleeve} stroke={OUT} strokeWidth={3} /> : null}
          {out.type === "kurye" ? <rect x={sx - 18} y={ey + fl * 0.38} width={36} height={14} fill="#e4eaee" stroke={OUT} strokeWidth={2.5} /> : null}
          {!shortSleeve && out.type === "tracksuit" ? <path d={`M ${sx + 12} ${ey} L ${sx + 10} ${hy}`} stroke="#fff" strokeWidth={5} /> : null}
          {!shortSleeve && !sivali ? <rect x={sx - 17} y={hy - 12} width={34} height={10} fill={out.topShade} stroke={OUT} strokeWidth={3} /> : null}
          <BilekEk look={look} side={side} sx={sx} hy={hy} />
          {side === "r" && look.bileklik ? <rect x={sx - 18} y={hy - 4} width={36} height={12} rx={4} fill="#f6f6f2" stroke={OUT} strokeWidth={3} /> : null}
          {(pose.agizKapa ?? 0) > 0.5 && (!pose.agizKapaEl || (pose.agizKapaEl === "sag") === (side === "r")) ? null : (
            <>
            <circle cx={sx} cy={hy + 12} r={21 * (1 + 0.22 * kilo)} fill={handFill} stroke={OUT} strokeWidth={SW} />
            {look.tirnak ? [-11, -1, 9].map((dxn) => <ellipse key={dxn} cx={sx + dxn} cy={hy + 30} rx={3.6} ry={5} fill={look.tirnak} stroke={OUT} strokeWidth={1.5} />) : null}
            {look.kil ? <path d={`M ${sx - 8} ${hy + 4} l 3 -5 M ${sx + 2} ${hy + 2} l 3 -5 M ${sx + 10} ${hy + 6} l 3 -5`} stroke={look.hair.color} strokeWidth={1.8} opacity={0.6} /> : null}
            <path d={`M ${sx + 12 * dir * -1} ${hy + 2} q ${-10 * dir} 6 ${-4 * dir} 16`} fill="none" stroke={OUT} strokeWidth={3} strokeLinecap="round" opacity={0.7} />
            </>
          )}
          {side === "l" && pose.murekkep ? (
            <g>
              <circle cx={sx - 6} cy={hy + 24} r={7} fill="#10204a" opacity={0.9} />
              <path d={`M ${sx + 12} ${hy + 4} q 6 14 2 26`} stroke="#10204a" strokeWidth={5} strokeLinecap="round" opacity={0.6} fill="none" />
            </g>
          ) : null}
          {side === "r" && pose.prop && pose.prop !== "none" && !propGizle ? (
            <g transform={`rotate(${-(a.upper + a.fore) * dir} ${sx} ${hy + 12})`}>
              <HandProp prop={pose.prop} x={sx} y={hy + 12} look={look} />
              <circle cx={sx} cy={hy + 12} r={21 * (1 + 0.22 * kilo)} fill={handFill} stroke={OUT} strokeWidth={SW} />
            </g>
          ) : null}
        </g>
      </g>
    );
  };

  // --- legs ---
  /** Kırmızı Düğme: terlik / bağcık (ayakkabının yerine ya da üstüne), ayakta duruşun koordinatlarında */
  const AyakEk = ({ side }: { side: -1 | 1 }) => {
    const m = (d: string) => d;
    const ayna = side < 0 ? undefined : "translate(400 0) scale(-1 1)";
    if (look.tavsanTerlik) {
      // tavşan terlik: tüylü yuvarlak gövde, iki uzun kulak, minik göz ve pembe burun; taban tertemiz beyaz
      const c = look.tavsanTerlik;
      return (
        <g transform={ayna}>
          <path d="M 120 972 Q 116 992 146 992 L 204 992 L 204 972 Z" fill="#ffffff" stroke={OUT} strokeWidth={3} />
          <path d="M 122 970 Q 112 930 152 924 L 204 926 L 204 976 L 132 978 Z" fill={c} stroke={OUT} strokeWidth={3.5} strokeLinejoin="round" />
          <ellipse cx={138} cy={918} rx={8} ry={22} fill={c} stroke={OUT} strokeWidth={3} transform="rotate(-24 138 918)" />
          <ellipse cx={156} cy={914} rx={8} ry={22} fill={c} stroke={OUT} strokeWidth={3} transform="rotate(-6 156 914)" />
          <ellipse cx={138} cy={920} rx={3.5} ry={13} fill="#ffb0c8" transform="rotate(-24 138 920)" />
          <ellipse cx={156} cy={916} rx={3.5} ry={13} fill="#ffb0c8" transform="rotate(-6 156 916)" />
          <circle cx={136} cy={950} r={3} fill={OUT} />
          <ellipse cx={126} cy={958} rx={4} ry={3} fill="#ff8aac" />
        </g>
      );
    }
    if (look.terlik && look.tekTerlik && side === 1) {
      // tek terlik: bu ayakta yalnız çorap (kaçırılırken terliğin biri düşmüş); başparmakta delik
      return (
        <g transform={ayna}>
          <path d="M 134 948 Q 124 980 158 980 L 200 980 L 200 944 Z" fill="#e6e2d8" stroke={OUT} strokeWidth={3.5} strokeLinejoin="round" />
          <ellipse cx={140} cy={964} rx={6} ry={5} fill={skin} stroke={OUT} strokeWidth={2} />
          <path d="M 160 956 q 10 4 20 0" stroke="#bdb6a6" strokeWidth={2.5} fill="none" />
        </g>
      );
    }
    if (look.terlik) {
      return (
        <g transform={ayna}>
          <path d={m("M 126 968 Q 124 986 150 986 L 202 986 L 202 968 Z")} fill="#2b2f36" stroke={OUT} strokeWidth={3.5} strokeLinejoin="round" />
          <path d={m("M 136 950 Q 128 974 160 972 L 198 972 L 198 946 Z")} fill={skin} stroke={OUT} strokeWidth={3.5} strokeLinejoin="round" />
          <path d={m("M 148 952 L 198 950 L 198 966 L 144 968 Z")} fill={look.terlik} stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
          <path d={m("M 134 962 q 2 -8 8 -6 M 136 970 q 3 -6 8 -4")} stroke={OUT} strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.7} />
        </g>
      );
    }
    if (look.bagcik) {
      return (
        <g stroke={look.bagcik} strokeWidth={3.2} strokeLinecap="round" fill="none" transform={ayna}>
          <path d={m("M 172 951 L 192 959 M 172 959 L 192 951")} />
          <path d={m("M 182 950 q -12 -12 -14 -2 q 4 6 14 2 q 12 -12 14 -2 q -4 6 -14 2")} />
        </g>
      );
    }
    return null;
  };
  /** 7/24 B6 (opt-in): popo üstü yere çökme. k=0 ayakta bacaklar, k=1 yerde: uyluklar kalçadan dizlere yukarı (göbeğin
   *  önünde), baldırlar dizden öndeki ayaklara iner, ayakkabılar burunları kameraya dönük. Gövdeden sonra çizilir. */
  const YerBacak = ({ k }: { k: number }) => {
    // yerde oturuş: etek/peştamal/badi/crop altında bacak ÇIPLAK (ten); yalnız pantolonlu kıyafette pantolon rengi
    const ciplakBacak = ["badi", "elbiseSik", "crop", "pestamal", "dress", "hostes", "yerli"].includes(out.type);
    const pants = ciplakBacak ? skin : out.bottom;
    const F = 985 - 345 * k;
    const shoe = out.shoes === "skin" ? skin : out.shoes;
    const parts = [-1, 1].map((side) => {
      const kx = (side < 0 ? 172 : 228) + side * 18 * k;
      const ky = 790 - 315 * k;
      const fx = (side < 0 ? 170 : 230) + side * 26 * k;
      const fy = F - 36 + 52 * k;
      const w = 28 + 3 * k;
      const h0 = side < 0 ? 146 : 200, h1 = side < 0 ? 200 : 254;
      return { side, kx, ky, fx, fy, w, h0, h1 };
    });
    return (
      <g>
        {parts.map(({ side, kx, ky, w, h0, h1 }) => (
          // uyluk: kalçadan dize; dış yanı kaslı kavis (kalçada geniş, dize doğru incelir), baldırın arkasından taşar
          <path key={`u${side}`} d={side < 0
            ? `M ${h1} 600 L ${h0} 600 Q ${h0 - 14} ${(600 + ky) / 2} ${kx - w - 4} ${ky + 18} L ${kx + w - 6} ${ky + 18} Z`
            : `M ${h0} 600 L ${h1} 600 Q ${h1 + 14} ${(600 + ky) / 2} ${kx + w + 4} ${ky + 18} L ${kx - w + 6} ${ky + 18} Z`}
            fill={pants} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
        ))}
        {out.type === "pestamal" ? (() => {
          // peştamal oturunca uylukların üstüne örtülür, dizlerin arasından sarkar (kumaş bel rulosundan dizlere)
          const L = parts[0], R = parts[1];
          const d = `M 108 600 Q 200 616 292 600 L ${R.kx + R.w + 8} ${R.ky + 14} Q 200 ${R.ky + 40} ${L.kx - L.w - 8} ${L.ky + 14} Z`;
          return (
            <g>
              <path d={d} fill={out.bottom ?? "#c8433a"} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
              {[0.2, 0.4, 0.6, 0.8].map((u, n) => <path key={n} d={`M ${108 + 184 * u} 606 L ${L.kx - L.w + (R.kx + R.w - L.kx + L.w) * u} ${L.ky + 22}`} stroke={out.accent ?? "#f2ece0"} strokeWidth={n % 2 ? 9 : 5} opacity={0.8} />)}
            </g>
          );
        })() : null}
        {parts.map(({ side, kx, ky, fx, fy, w }) => (
          <g key={`s${side}`}>
            {/* baldır (B16 P1 düzeltme): diz kapağı baldırla TEK parça yuvarlak üst; kaval kemiği bileğe doğru incelir, dış yanda
                hafif baldır kası. Ayrı çizgili diz topu YOK (kukla gibi görünüyordu). */}
            <path d={`M ${kx - w} ${ky + 14} Q ${kx - w} ${ky - 18} ${kx} ${ky - 20} Q ${kx + w} ${ky - 18} ${kx + w} ${ky + 14}`
              + ` Q ${kx + w + (side > 0 ? 6 : 1)} ${ky + (fy - ky) * 0.4} ${fx + w * 0.62} ${fy - 4} L ${fx - w * 0.62} ${fy - 4}`
              + ` Q ${kx - w - (side < 0 ? 6 : 1)} ${ky + (fy - ky) * 0.4} ${kx - w} ${ky + 14} Z`} fill={pants} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
            <path d={`M ${kx + side * w * 0.5} ${ky + 26} Q ${kx + side * w * 0.62} ${ky + (fy - ky) * 0.45} ${fx + side * w * 0.35} ${fy - 10}`} stroke="#00000026" strokeWidth={6} fill="none" strokeLinecap="round" />
          </g>
        ))}
        {parts.map(({ side, kx, ky, w }) => (
          <g key={`d${side}`} opacity={Math.min(1, k * 3)}>
            <path d={`M ${kx - w * 0.5} ${ky - 6} Q ${kx} ${ky - 16} ${kx + w * 0.5} ${ky - 6}`} stroke="#ffffff" strokeWidth={5} opacity={0.22} fill="none" strokeLinecap="round" />
            <path d={`M ${kx - w * 0.45} ${ky + 16} Q ${kx} ${ky + 22} ${kx + w * 0.45} ${ky + 16}`} stroke="#00000022" strokeWidth={4} fill="none" strokeLinecap="round" />
          </g>
        ))}
        {parts.map(({ side, fx, fy }) => (
          <g key={`a${side}`}>
            <path d={`M ${fx - 30} ${fy - 4} Q ${fx - 36} ${fy + 30 + 6 * k} ${fx} ${fy + 32 + 6 * k} Q ${fx + 36} ${fy + 30 + 6 * k} ${fx + 30} ${fy - 4} Z`} fill={shoe} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
            <path d={`M ${fx - 31} ${fy + 18 + 4 * k} Q ${fx} ${fy + 26 + 6 * k} ${fx + 31} ${fy + 18 + 4 * k}`} stroke="#b8b8b8" strokeWidth={6} fill="none" opacity={0.8} />
            <path d={`M ${fx - 12} ${fy + 2} L ${fx + 12} ${fy + 2} M ${fx - 10} ${fy + 9} L ${fx + 10} ${fy + 9}`} stroke="#9a9a9a" strokeWidth={2.5} opacity={0.7 * k} />
          </g>
        ))}
      </g>
    );
  };
  const Legs = () => {
    const pants = out.bottom;
    const skirt = out.type === "maksiEtek" || out.type === "badi" || out.type === "elbiseSik" || out.type === "crop" || out.type === "pestamal" || out.type === "dress" || out.type === "hostes" || out.type === "yerli" || (out.type === "school" && !male);
    const legFill = skirt ? skin : pants;
    if (pose.body === "sit" && pose.bacakUst) {
      // B20 (genel): önden bacak bacak üstüne oturuş (bacakUst 1: sağ bacak üstte sola atılır, −1: ayna). Önden düz oturuş ayakta
      // gibi okunuyordu; üstteki uyluk alttaki dizin üstünden çapraz geçer, baldırı çapraz sarkar, ayağı yerden kalkık ve uca basık.
      const shoe = out.shoes === "skin" ? skin : out.shoes;
      return (
        <g transform={pose.bacakUst < 0 ? "translate(400 0) scale(-1 1)" : undefined}>
          <path d="M 140 600 L 122 690 Q 160 676 196 692 L 200 640 L 204 692 Q 240 676 278 690 L 260 600 Z" fill={legFill} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
          {/* alttaki bacak (sol): dik baldır, ayak yerde */}
          <path d="M 124 716 Q 122 668 159 664 Q 196 668 194 716 Q 190 770 186 800 Q 184 842 178 878 L 138 878 Q 132 842 132 800 Q 128 770 124 716 Z" fill={legFill} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
          {look.terlik || look.tavsanTerlik ? null : <path d="M 124 876 Q 120 908 156 908 L 190 908 L 190 876 Z" fill={shoe} stroke={OUT} strokeWidth={SW} />}
          {/* üstteki baldır: alttaki dizin üstünden sağa-aşağı çapraz sarkar */}
          <path d="M 138 706 Q 150 690 178 692 Q 214 744 252 806 Q 258 822 244 830 Q 230 834 222 822 Q 176 770 138 706 Z" fill={legFill} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M 170 712 Q 200 752 228 796" stroke="#00000022" strokeWidth={5} fill="none" />
          {/* uca basık ayak (yerden kalkık) */}
          {look.terlik || look.tavsanTerlik ? null : <path d="M 226 816 Q 236 846 262 862 Q 276 866 274 852 Q 266 826 250 806 Z" fill={shoe} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />}
          {/* üstteki uyluk: sağ kalçadan alttaki dizin üstüne çapraz; diz kapağı solda */}
          <path d="M 262 606 Q 272 652 240 680 Q 200 708 150 714 Q 118 714 116 690 Q 116 666 146 660 Q 190 650 214 612 Z" fill={legFill} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M 134 672 Q 148 664 162 670" stroke="#ffffff" strokeWidth={5} opacity={0.35} fill="none" strokeLinecap="round" />
          <path d="M 150 706 Q 196 700 236 676" stroke="#00000024" strokeWidth={5} fill="none" />
        </g>
      );
    }
    if (pose.body === "sit") {
      return (
        <g>
          {/* önden oturan bacak (B11 düzeltme): uyluklar kameraya doğru kısalır; DİZ üstte yuvarlak kapak, altı açık: kapağın iki yanı
              baldırın dış çizgilerine devam eder, baldır bileğe doğru incelir */}
          <path d="M 140 600 L 122 690 Q 160 676 196 692 L 200 640 L 204 692 Q 240 676 278 690 L 260 600 Z" fill={legFill} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
          {[-1, 1].map((sd) => (
            <g key={sd} transform={sd > 0 ? "translate(400 0) scale(-1 1)" : undefined}>
              <path d="M 124 716 Q 122 668 159 664 Q 196 668 194 716 Q 190 770 186 800 Q 184 842 178 878 L 138 878 Q 132 842 132 800 Q 128 770 124 716 Z" fill={legFill} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
              <path d="M 140 690 Q 159 676 178 690" stroke="#ffffff" strokeWidth={5} opacity={0.35} fill="none" strokeLinecap="round" />
              <path d="M 134 742 Q 136 790 140 840" stroke="#00000022" strokeWidth={5} fill="none" />
            </g>
          ))}
          {look.terlik || look.tavsanTerlik ? null : <path d="M 124 876 Q 120 908 156 908 L 190 908 L 190 876 Z" fill={out.shoes === "skin" ? skin : out.shoes} stroke={OUT} strokeWidth={SW} />}
          {look.terlik || look.tavsanTerlik ? null : <path d="M 210 876 L 210 908 L 244 908 Q 280 908 276 876 Z" fill={out.shoes === "skin" ? skin : out.shoes} stroke={OUT} strokeWidth={SW} />}
          {look.serit ? <path d="M 133 704 L 138 874 M 267 704 L 262 874" stroke={look.serit} strokeWidth={6} /> : null}
          <g transform="translate(-14 -70)"><AyakEk side={-1} /></g>
          <g transform="translate(12 -70)"><AyakEk side={1} /></g>
        </g>
      );
    }
    if (diz2 > 0.01) {
      // B10 (düzeltme): iki dizi üstünde, topuklarına oturmuş (önden). Kalça yerden ~105 birim yukarıda; uyluklar kameraya
      // doğru kısalır, dizler yere değer (kameraya yakın: biraz geniş/aşağıda); ayaklar kalçanın altında, topuklar yanlardan görünür.
      const zemin = 985 - groundShift;
      const kz = zemin - 4;
      const shoe = out.shoes === "skin" ? skin : out.shoes;
      return (
        <g>
          <ellipse cx={200} cy={zemin + 2} rx={120} ry={16} fill="#000" opacity={0.3} />
          {[[146, 200, -1], [200, 254, 1]].map(([a, b, sd]) => (
            <path key={`t${sd}`} d={`M ${sd < 0 ? a - 10 : b + 10} ${kz - 2} q ${sd * 22} 2 ${sd * 30} -14 l ${-sd * 4} -12 q ${-sd * 16} -4 ${-sd * 30} 6 Z`} fill={shoe} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
          ))}
          {[[146, 200, -1], [200, 254, 1]].map(([a, b, sd]) => {
            const ka = a + sd * 8 - 6, kb = b + sd * 8 + 6;
            return (
              <g key={sd}>
                <path d={`M ${a - 2} 585 L ${b + 2} 585 Q ${kb + 4} ${kz - 40} ${kb} ${kz - 16} Q ${(ka + kb) / 2} ${kz + 8} ${ka} ${kz - 16} Q ${ka - 4} ${kz - 40} ${a - 2} 585 Z`} fill={legFill} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
                <path d={`M ${ka + 10} ${kz - 22} Q ${(ka + kb) / 2} ${kz - 6} ${kb - 10} ${kz - 22}`} stroke="#00000030" strokeWidth={5} fill="none" />
              </g>
            );
          })}
          <path d={`M 200 600 L 200 ${kz - 30}`} stroke="#00000035" strokeWidth={5} />
        </g>
      );
    }
    if (dizK > 0) {
      // diz çökme (önden): sol uyluk dik iner, diz yere değer, baldır geriye (görünmez) kısalır;
      // sağ uyluk kameraya doğru kısalır, diz yukarıda, baldır dik, ayak yere basar
      const k = dizK;
      // B14: çıplak bacaklı kıyafetlerde (badi/elbiseSik/crop) diz çökünce bacak TEN rengi (eskiden pantolon rengiydi: siyah görünüyordu)
      const lf = out.type === "badi" || out.type === "elbiseSik" || out.type === "crop" ? skin : legFill;
      const sol = 175 * (1 - k);
      const sagUy = 600 + 175 * (1 - 0.8 * k);
      const zemin = 985 - 185 * k - 28;
      const ayak = (x: number, y: number, key: string) => (
        <path key={key} d={`M ${x - 26} ${y} Q ${x - 28} ${y + 32} ${x + 6} ${y + 32} L ${x + 30} ${y + 32} L ${x + 30} ${y} Z`} fill={out.shoes === "skin" ? skin : out.shoes} stroke={OUT} strokeWidth={SW} />
      );
      return (
        <g>
          {/* sol bacak: uyluk + kısalan baldır */}
          <path d={`M 146 600 L 144 775 L 196 775 L 200 600 Z`} fill={lf} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
          {sol > 4 ? <path d={`M 146 772 L 146 ${775 + sol} L 194 ${775 + sol} L 196 772 Z`} fill={lf} stroke={OUT} strokeWidth={SW} /> : null}
          {k < 0.6 ? ayak(170, 775 + sol - 2, "al") : null}
          <ellipse cx={170} cy={786} rx={30} ry={18 + 6 * k} fill={lf} stroke={OUT} strokeWidth={SW} />
          {/* sağ bacak: kısalmış uyluk, öne çıkan diz, dik baldır, basan ayak */}
          <path d={`M 202 600 L 256 600 L ${258 + 6 * k} ${sagUy} L ${198 - 4 * k} ${sagUy} Z`} fill={lf} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
          <path d={`M ${204 - 2 * k} ${sagUy - 6} L ${204} ${zemin} L ${256} ${zemin} L ${256 + 4 * k} ${sagUy - 6} Z`} fill={lf} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
          <ellipse cx={230 + k} cy={sagUy - 4} rx={31 + 4 * k} ry={22 + 8 * k} fill={lf} stroke={OUT} strokeWidth={SW} />
          {ayak(230, zemin, "ar")}
        </g>
      );
    }
    const leg = (side: number) => {
      const hx = side < 0 ? 172 : 228;
      const rot = walking ? walkPhase * 9.5 * side : running ? runU * 28 * side : pose.legRot ? pose.legRot[side < 0 ? 0 : 1] : 0;
      return (
        <g key={side} transform={`rotate(${rot} ${hx} 600)`}>
          {out.type === "badi" || out.type === "elbiseSik" || out.type === "crop" ? (
            // B11: şekilli çıplak bacak: dolgun uyluk, diz, baldır kavisi, ince bilek
            <g transform={side > 0 ? "translate(400 0) scale(-1 1)" : undefined}>
              <path d="M 128 600 Q 120 690 146 792 Q 136 850 156 948 L 188 948 Q 196 862 188 796 Q 200 720 200 600 Z" fill={skin} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
              <path d="M 158 786 Q 168 796 180 788" stroke={look.skinShade} strokeWidth={4} fill="none" />
              <path d="M 142 640 Q 138 700 150 760" stroke="#ffffff" strokeWidth={5} opacity={0.3} fill="none" strokeLinecap="round" />
              <path d="M 150 830 Q 146 870 156 910" stroke={look.skinShade} strokeWidth={4} opacity={0.7} fill="none" />
            </g>
          ) : <path d={side < 0 ? "M 146 600 L 144 950 L 196 950 L 200 600 Z" : "M 200 600 L 204 950 L 256 950 L 254 600 Z"} fill={legFill} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />}
          {look.serit ? <path d={side < 0 ? "M 151 606 L 150 944" : "M 249 606 L 250 944"} stroke={look.serit} strokeWidth={7} /> : null}
          {out.type === "pijama" ? <PijamaBacak side={side} renk={out.topShade} /> : null}
          <KoruyucuBacak look={look} side={side} />
          {out.type === "tulum" ? (
            <g>
              <path d={side < 0 ? "M 144 926 L 196 926 L 196 948 L 144 948 Z" : "M 204 926 L 256 926 L 256 948 L 204 948 Z"} fill={out.topShade} stroke={OUT} strokeWidth={3} />
              {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${(side < 0 ? 150 : 210) + i * 10} 928 v 18`} stroke="#b8bec0" strokeWidth={2} />)}
            </g>
          ) : null}
          {look.terlik || look.tavsanTerlik ? null : <path d={side < 0 ? "M 138 946 Q 136 978 170 978 L 198 978 L 198 946 Z" : "M 202 946 L 202 978 L 230 978 Q 264 978 262 946 Z"} fill={out.shoes === "skin" ? skin : out.shoes} stroke={OUT} strokeWidth={SW} />}
          <AyakEk side={side as -1 | 1} />
        </g>
      );
    };
    return (
      <g transform={kilo ? `translate(200 0) scale(${1 + 0.32 * kilo} 1) translate(-200 0)` : undefined}>
        {leg(-1)}
        {leg(1)}
      </g>
    );
  };

  // --- torso + outfit ---
  const torsoEnd = longCoat ? 740 : 628;
  const Torso = () => {
    const t = out.type;
    const body = `M 128 340 Q 200 320 272 340 Q 290 360 282 470 L ${longCoat ? 292 : 268} ${torsoEnd} Q 200 ${torsoEnd + 16} ${longCoat ? 108 : 132} ${torsoEnd} L 118 470 Q 110 360 128 340 Z`;
    const skirtGirl = t === "dress" || (t === "school" && !male);
    return (
      <g>
        {t === "yerli" && male ? (
          <g>
            <path d="M 130 590 L 122 770 Q 200 784 278 770 L 270 590 Z" fill={out.bottom} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
            <path d="M 150 600 L 236 772" stroke="#00000033" strokeWidth={5} />
            <path d="M 126 760 Q 200 774 274 760" stroke={out.topShade} strokeWidth={6} fill="none" strokeDasharray="12 8" />
          </g>
        ) : null}
        {t === "yerli" && !male ? (
          <g>
            {/* diz çökünce etek öne çıkan sağ dizin üstüne dökülür; sağ kenarı kalkar, baldır ve ayak görünür */}
            <path d={`M 132 590 L 112 800 Q 170 812 ${210 + 6 * dizK} ${800 - 26 * dizK} Q ${250 + 4 * dizK} ${800 - 96 * dizK} ${288 + 12 * dizK} ${800 - 120 * dizK} L 268 590 Z`} fill={out.bottom} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
            {dizK > 0.05 ? <path d={`M 214 ${612} Q ${246 + 10 * dizK} ${610 + 20 * dizK} ${272 + 12 * dizK} ${640 + 10 * dizK}`} stroke="#00000035" strokeWidth={5} fill="none" opacity={dizK} /> : null}
            {new Array(12).fill(0).map((_, i) => { const x = 118 + i * 15; const yk = x < 200 ? 800 + (x - 118) * 0.05 : 800 - dizK * Math.min(120, (x - 200) * 1.3); return <path key={i} d={`M ${x} ${yk} l -2 26`} stroke={out.bottom} strokeWidth={6} strokeLinecap="round" />; })}
            <path d="M 150 660 Q 200 676 250 660" stroke="#00000030" strokeWidth={4} fill="none" />
          </g>
        ) : null}
        {t === "hostes" ? (
          <g>
            <path d="M 136 590 L 140 790 Q 200 800 260 790 L 264 590 Z" fill={out.bottom} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
            <path d="M 200 700 L 200 796" stroke={OUT} strokeWidth={3} opacity={0.6} />
          </g>
        ) : null}
        {t === "hoodie" ? <path d="M 140 330 Q 200 390 260 330 Q 250 300 200 296 Q 150 300 140 330 Z" fill={out.topShade} stroke={OUT} strokeWidth={SW} /> : null}
        {skirtGirl && t === "dress" && !look.mini && GH.dizK > 0 ? (() => {
          // B20 (genel): uzun elbiseyle diz çökme: etek düz yere inmez (ayakta gibi okunurdu); diz çökülen zemine iner, yere yayılır,
          // öndeki kalkık diz kumaşı kabartır, yanlarda yere dökülen kıvrımlar. Zemin: bacak çiziminin diz zemini (985 − 185k − 28).
          const k = GH.dizK, zK = 830 + (985 - 185 * k - 18 - 830) * k, yay = 46 * k, dz = 600 + 175 * (1 - 0.8 * k);
          return (
            <g>
              <path d={`M 136 590 Q ${118 - yay * 0.3} ${zK - 120} ${96 - yay} ${zK - 4} Q ${150} ${zK + 14} 200 ${zK + 8} Q ${252} ${zK + 14} ${304 + yay} ${zK - 4} Q ${300 + yay * 0.2} ${dz + 40} ${266 + 8 * k} ${dz - 10} L 264 590 Z`}
                fill={out.top} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
              <path d={`M ${236} ${dz + 14} Q ${240} ${dz + 60} ${236} ${zK + 6} M ${166} 612 Q ${150} ${zK - 90} ${132 - yay * 0.6} ${zK} M ${284 + 6 * k} ${dz + 24} Q ${298 + yay * 0.4} ${zK - 40} ${290 + yay} ${zK - 2}`} stroke={out.topShade} strokeWidth={4} fill="none" />
              <ellipse cx={238 + 4 * k} cy={dz - 4} rx={36} ry={20} fill="#ffffff" opacity={0.12 * k} />
            </g>
          );
        })() : skirtGirl && pose.body === "sit" && (look.mini || t !== "dress") ? (
          // B20 (genel): oturunca kısa etek kucağa yayılır: etek ucu yatay ve geniş (uyluklar kameraya doğru), altında uyluklara düşen gölge
          <g>
            <path d="M 136 590 L 98 634 Q 200 656 302 634 L 264 590 Z" fill={t === "dress" ? out.top : out.bottom} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
            <path d="M 156 604 Q 140 624 130 640 M 244 604 Q 260 624 270 640" stroke={t === "dress" ? out.topShade : "#00000033"} strokeWidth={4} fill="none" />
            <path d="M 104 640 Q 200 662 296 640 Q 200 680 104 640 Z" fill="#000" opacity={0.3} />
          </g>
        ) : skirtGirl ? (
          <path
            d={`M 136 590 L ${t === "dress" ? 96 : 110} ${t === "dress" ? (look.mini ? 690 : 830) : 760} Q 200 ${t === "dress" ? (look.mini ? 706 : 850) : 776} ${t === "dress" ? 304 : 290} ${t === "dress" ? (look.mini ? 690 : 830) : 760} L 264 590 Z`}
            fill={t === "dress" ? out.top : out.bottom}
            stroke={OUT}
            strokeWidth={SW}
            strokeLinejoin="round"
          />
        ) : null}
        {skirtGirl && !(t === "dress" && !look.mini && GH.dizK > 0) && !(pose.body === "sit" && (look.mini || t !== "dress")) ? <path d={`M 170 610 L 150 ${t === "dress" ? (look.mini ? 690 : 830) : 760} M 230 610 L 250 ${t === "dress" ? (look.mini ? 690 : 830) : 760} M 200 612 L 200 ${t === "dress" ? (look.mini ? 698 : 840) : 768}`} stroke={t === "dress" ? out.topShade : "#00000033"} strokeWidth={4} /> : null}
        {t === "badi" ? <Badi look={look} /> : t === "elbiseSik" ? <ElbiseSik look={look} /> : t === "crop" ? <Crop look={look} /> : <path d={t === "maksiEtek" ? "M 130 340 Q 200 324 270 340 Q 288 362 280 420 Q 272 468 262 508 L 138 508 Q 128 468 120 420 Q 112 362 130 340 Z" : body} fill={t === "atlet" || t === "pestamal" ? skin : out.top} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />}
        {look.hastaOnlugu ? (
          <g>
            {/* hasta önlüğü: bol kesim, V yaka, benek deseni, boyunda bağcık */}
            {/* (B20 düzeltme) otururken etek kucağa düşer: etek ucu dizlerin üstünde biter (ayakta boyu oturan kişiyi ayakta gösteriyordu) */}
            <path d={pose.body === "sit" ? "M 132 336 Q 200 318 268 336 Q 292 360 286 470 L 300 668 Q 200 690 100 668 L 114 470 Q 108 360 132 336 Z" : "M 132 336 Q 200 318 268 336 Q 292 360 286 470 L 296 760 Q 200 780 104 760 L 114 470 Q 108 360 132 336 Z"} fill={look.hastaOnlugu} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
            {new Array(pose.body === "sit" ? 24 : 30).fill(0).map((_, i) => <circle key={i} cx={128 + (i % 6) * 30 + (Math.floor(i / 6) % 2) * 15} cy={380 + Math.floor(i / 6) * 76} r={3.2} fill="#4a6a8a" opacity={0.55} />)}
            <path d="M 168 334 L 200 392 L 232 334" fill="#dfe8f0" stroke={OUT} strokeWidth={3.5} strokeLinejoin="round" />
            <path d={pose.body === "sit" ? "M 150 520 Q 200 540 250 520 M 130 612 Q 200 640 270 612" : "M 150 520 Q 200 540 250 520 M 142 640 Q 200 664 258 640"} stroke="#000" strokeWidth={4} opacity={0.12} fill="none" />
            <path d="M 214 346 q 18 -4 26 8 M 214 346 q 14 10 20 22" stroke="#e8eef2" strokeWidth={4} fill="none" strokeLinecap="round" />
          </g>
        ) : null}
        {look.yelek ? (
          <g>
            {/* B20 (genel): önü açık iş yeleği (turuncu market yeleği): iki ön panel, iki reflektör şerit, kenar biye; isimlik üstüne çizilir */}
            {[1, -1].map((k) => (
              <g key={k} transform={k === -1 ? "translate(400 0) scale(-1 1)" : undefined}>
                <path d="M 134 336 Q 152 328 172 331 Q 180 380 194 424 L 192 634 L 114 630 Q 110 540 112 460 Q 112 372 134 336 Z" fill={look.yelek} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
                <path d="M 114 540 L 192 543 L 192 560 L 113 557 Z M 114 586 L 192 589 L 192 606 L 114 603 Z" fill="#d2d6da" stroke={OUT} strokeWidth={2.5} strokeLinejoin="round" />
                <path d="M 172 331 Q 180 380 194 424 L 192 634" fill="none" stroke="#00000030" strokeWidth={6} />
                <path d="M 128 470 Q 150 476 170 470" fill="none" stroke="#00000026" strokeWidth={3} />
              </g>
            ))}
            {look.yelekEski ? <path d="M 120 610 l 8 14 l 6 -10 l 7 12 M 270 600 q 6 10 12 4" stroke={OUT} strokeWidth={2.5} fill="none" opacity={0.6} /> : null}
          </g>
        ) : null}
        {t === "badi" || t === "elbiseSik" || t === "crop" ? null : <path d={`M 250 360 Q 268 470 ${longCoat ? 266 : 252} ${torsoEnd - 8} L ${longCoat ? 284 : 268} ${torsoEnd - 8} Q 286 470 268 350 Z`} fill={out.topShade} opacity={0.7}  />}
        {/* per-outfit details */}
        {t === "tshirt" || t === "sweater" || t === "dress" || t === "tracksuit" ? <path d="M 172 330 Q 200 362 228 330" fill="none" stroke={OUT} strokeWidth={SW} /> : null}
        {look.zincirKalin ? (
          <g fill="none" strokeLinecap="round">
            {/* kalın Küba zinciri: boyundan göğse V inen halkalar */}
            <path d="M 168 334 Q 176 400 200 418 Q 224 400 232 334" stroke={OUT} strokeWidth={9} />
            <path d="M 168 334 Q 176 400 200 418 Q 224 400 232 334" stroke={look.zincirKalin} strokeWidth={6.5} />
            <path d="M 168 334 Q 176 400 200 418 Q 224 400 232 334" stroke="#7a5a18" strokeWidth={6.5} strokeDasharray="2.5 3.5" opacity={0.55} />
            <path d="M 170 336 Q 178 398 200 414" stroke="#fff6d0" strokeWidth={1.6} opacity={0.7} strokeDasharray="3 4" />
          </g>
        ) : null}
        {t === "sweater" ? <path d="M 136 612 Q 200 626 264 612" fill="none" stroke={out.topShade} strokeWidth={6} /> : null}
        {t === "maksiEtek" ? (() => {
          // drapeli üst: soldan sağa inen yumuşak kıvrımlar; yüksek bel pileli maksi etek (dökümlü, salınan etek ucu)
          const hem = pose.body === "sit" ? 892 : 954;
          const sw = sway * 6;
          const n = 22;
          const hemX = (i: number) => 34 + sw + (i / n) * 332;
          const waistX = (i: number) => 142 + (i / n) * 116;
          const etek = `M 142 500 Q 200 508 258 500 C 300 640 ${352 + sw} 820 ${366 + sw} ${hem - 8} ` +
            new Array(n).fill(0).map((_, i) => { const x0 = hemX(n - i), x1 = hemX(n - i - 1); return `Q ${(x0 + x1) / 2} ${hem + (i % 2 ? 10 : -2)} ${x1} ${hem - 4 + (i % 3) * 3}`; }).join(" ") +
            ` C ${48 + sw} 820 100 640 142 500 Z`;
          return (
            <g>
              <path d="M 150 356 Q 200 400 262 430 M 134 400 Q 190 446 248 496 M 136 452 Q 170 480 190 504" stroke={out.topShade} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.75} />
              <path d={etek} fill={out.bottom} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
              {new Array(n - 1).fill(0).map((_, i) => (
                <path key={i} d={`M ${waistX(i + 1)} 506 Q ${(waistX(i + 1) + hemX(i + 1)) / 2 + sw * 0.3} 740 ${hemX(i + 1)} ${hem - 2}`} stroke={i % 2 ? "#ffffff" : "#000000"} strokeOpacity={i % 2 ? 0.28 : 0.1} strokeWidth={i % 2 ? 3 : 2.4} fill="none" />
              ))}
              <path d="M 142 500 Q 200 508 258 500 L 259 514 Q 200 522 141 514 Z" fill={out.bottom} stroke={OUT} strokeWidth={2.5} />
            </g>
          );
        })() : null}
        {t === "tracksuit" ? <path d={`M 200 ${look.dikYaka ? 300 : 336} L 200 620`} stroke="#d8d8d8" strokeWidth={4} /> : null}
        {look.dikYaka ? (
          <g>
            {/* dik yaka: boynu saran yüksek bant, fermuar yakaya kadar, çekecek */}
            <path d="M 166 296 L 162 352 Q 200 368 238 352 L 234 296 Q 200 306 166 296 Z" fill={out.top} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
            <path d="M 170 330 Q 200 340 230 330" stroke={out.topShade} strokeWidth={4} fill="none" opacity={0.8} />
            <path d="M 200 302 L 200 362" stroke="#d8d8d8" strokeWidth={4} />
            <rect x={195} y={318} width={10} height={20} rx={3} fill="#e4e6ea" stroke={OUT} strokeWidth={2} />
          </g>
        ) : null}
        {t === "shirt" || t === "school" || t === "police" ? (
          <g>
            {t === "school" ? <path d="M 150 340 L 150 610 Q 200 622 250 610 L 250 340 L 220 330 L 200 420 L 180 330 Z" fill={out.top} stroke={OUT} strokeWidth={3} /> : null}
            {t === "school" ? <path d="M 180 330 L 200 420 L 220 330 Z" fill="#f6f5f0" stroke={OUT} strokeWidth={3} /> : null}
            <path d="M 176 326 L 200 356 L 168 368 Z M 224 326 L 200 356 L 232 368 Z" fill={t === "school" ? "#f6f5f0" : out.topShade} stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
            {t !== "school" ? <path d="M 200 356 L 200 620" stroke={OUT} strokeWidth={2.5} strokeOpacity={0.6} /> : null}
            {[400, 460, 520, 580].map((y) => (t !== "school" ? <circle key={y} cx={206} cy={y} r={3.5} fill={OUT} opacity={0.7} /> : null))}
          </g>
        ) : null}
        {(t === "shirt" || t === "suit" || t === "school") && out.accent ? (
          <path d="M 194 356 L 206 356 L 212 372 L 204 470 L 200 482 L 196 470 L 188 372 Z" fill={out.accent} stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
        ) : null}
        {look.refleks ? (
          <g>
            <path d="M 140 536 Q 200 544 260 536 L 261 556 Q 200 564 139 556 Z" fill="#c8ccd0" stroke={OUT} strokeWidth={2.5} />
            <path d="M 140 546 Q 200 554 260 546" stroke="#f4f6f0" strokeWidth={4} fill="none" opacity={0.9} />
            <path d="M 139 572 Q 200 580 261 572" stroke="#e8e030" strokeWidth={7} fill="none" />
            <rect x={214} y={384} width={34} height={24} rx={4} fill="#f4f4f0" stroke={OUT} strokeWidth={2} />
            <text x={231} y={402} textAnchor="middle" fontFamily="Arial" fontWeight={900} fontSize={14} fill="#d8282a">112</text>
          </g>
        ) : null}
        {t === "suit" ? (
          <g>
            <path d="M 172 330 L 200 420 L 228 330 Z" fill={look.icGomlek ?? "#f4f2ec"} stroke={OUT} strokeWidth={3} />
            {look.icGomlek ? <g>
              {/* açık yaka: iç gömleğin yaka uçları + boyunda ince gümüş zincir */}
              <path d="M 178 330 L 192 366 L 184 372 L 170 336 Z M 222 330 L 208 366 L 216 372 L 230 336 Z" fill={look.icGomlek} stroke={OUT} strokeWidth={2.5} strokeLinejoin="round" />
              <path d="M 186 334 L 200 380 L 214 334" fill="none" stroke="#f0c8a8" strokeWidth={0} />
            </g> : null}
            {look.zincir ? <path d="M 182 336 Q 200 372 218 336" stroke={look.zincir} strokeWidth={2.6} fill="none" strokeDasharray="3 2" /> : null}
            {look.cepMendil ? <path d="M 226 420 L 252 418 L 248 408 L 240 412 L 234 404 Z" fill={look.cepMendil} stroke={OUT} strokeWidth={2} /> : null}
            {out.accent ? <path d="M 194 340 L 206 340 L 210 352 L 204 418 L 200 426 L 196 418 L 190 352 Z" fill={out.accent} stroke={OUT} strokeWidth={3} /> : null}
            <path d="M 160 334 L 200 450 L 186 360 Z M 240 334 L 200 450 L 214 360 Z" fill={out.topShade} stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
            <circle cx={206} cy={500} r={5} fill={OUT} />
            <circle cx={206} cy={560} r={5} fill={OUT} />
            <path d="M 236 420 L 262 418" stroke={OUT} strokeWidth={3} />
          </g>
        ) : null}
        {t === "yerli" ? (
          <g>
            {/* dokuma deseni */}
            {[380, 430, 480, 530, 580].map((y) => <path key={y} d={`M 128 ${y} L 272 ${y}`} stroke={out.topShade} strokeWidth={4} strokeDasharray="10 8" opacity={0.8} />)}
            <path d="M 176 330 Q 200 372 224 330" fill="none" stroke={OUT} strokeWidth={SW} />
            {out.accent ? <path d="M 150 332 Q 200 360 272 470 L 270 520 Q 210 410 136 350 Z" fill={out.accent} stroke={OUT} strokeWidth={3} strokeLinejoin="round" /> : null}
            {out.accent ? <path d="M 160 346 Q 210 380 266 476" stroke="#f2e6cf" strokeWidth={4} fill="none" strokeDasharray="10 8" opacity={0.7} /> : null}
            {/* ip kemer */}
            <path d="M 132 590 Q 200 606 268 590" stroke="#a57a44" strokeWidth={9} fill="none" />
            <path d="M 238 598 l 6 40 M 248 596 l 10 36" stroke="#a57a44" strokeWidth={5} />
          </g>
        ) : null}
        {t === "hostes" ? (
          <g>
            {/* beyaz bluz V yaka */}
            <path d="M 170 330 L 200 440 L 230 330 Z" fill="#f7f6f2" stroke={OUT} strokeWidth={3} />
            {/* ceket yakaları */}
            <path d="M 158 334 L 200 470 L 184 360 Z M 242 334 L 200 470 L 216 360 Z" fill={out.topShade} stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
            {/* boyun fuları: yanda düğüm, iki uç */}
            <path d="M 172 334 Q 200 352 228 334 L 226 348 Q 200 366 174 348 Z" fill={out.accent ?? "#c9312f"} stroke={OUT} strokeWidth={3} />
            <path d="M 226 340 L 254 372 L 238 384 L 220 350 Z M 230 344 L 246 398 L 230 402 L 222 352 Z" fill={out.accent ?? "#c9312f"} stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
            <circle cx={226} cy={344} r={8} fill={out.accent ?? "#c9312f"} stroke={OUT} strokeWidth={3} />
            <path d="M 180 342 Q 200 352 220 342" stroke="#f2e3b0" strokeWidth={3} fill="none" />
            {/* altın kanat rozeti */}
            <path d="M 140 410 q 12 -10 24 -2 q 12 -8 24 2 q -12 6 -24 4 q -12 2 -24 -4 Z" fill="#d9b45a" stroke={OUT} strokeWidth={2} />
            <circle cx={164} cy={410} r={4} fill="#f6e6a6" stroke={OUT} strokeWidth={1.5} />
            {/* isim kartı */}
            <rect x={222} y={420} width={36} height={14} rx={3} fill="#f2f2ee" stroke={OUT} strokeWidth={2} />
            {/* düğmeler + bel */}
            <circle cx={206} cy={500} r={5} fill="#d9b45a" stroke={OUT} strokeWidth={2} />
            <circle cx={206} cy={555} r={5} fill="#d9b45a" stroke={OUT} strokeWidth={2} />
            <path d="M 236 470 L 262 468" stroke={OUT} strokeWidth={3} />
          </g>
        ) : null}
        {t === "kotCeket" ? (() => {
          // B18 (GENEL): açık kot ceket + fitilli atlet + kemer + (look.zincir) kalın zincir
          const ic = out.accent ?? "#f2f0ea", dk = "#a8c6de", koyu = out.topShade;
          return (
            <g>
              {/* yıkanmış kot dokusu */}
              {[[150, 470, 22, 50], [250, 470, 22, 50], [146, 560, 18, 40], [254, 560, 18, 40]].map(([x, y, rx, ry], i) => <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill="#ffffff" opacity={0.08} />)}
              {/* atlet + fitiller */}
              <path d="M 178 334 Q 200 352 222 334 L 230 600 L 170 600 Z" fill={ic} stroke={OUT} strokeWidth={2.5} />
              {[184, 191, 198, 205, 212].map((x) => <path key={x} d={`M ${x} 352 L ${x + (x - 200) * 0.06} 598`} stroke="#d4d0c6" strokeWidth={1.6} />)}
              {/* kemer + toka */}
              <rect x={166} y={596} width={68} height={17} fill="#18181a" stroke={OUT} strokeWidth={2} />
              <rect x={191} y={594} width={20} height={21} rx={2} fill="#c4c9ce" stroke={OUT} strokeWidth={2} />
              <rect x={196} y={599} width={10} height={11} fill="#18181a" />
              {/* ön kenarlar (açık) + dikişler */}
              <path d="M 176 336 L 168 640" stroke={OUT} strokeWidth={3.2} fill="none" />
              <path d="M 224 336 L 232 640" stroke={OUT} strokeWidth={3.2} fill="none" />
              <path d="M 170 352 L 162 636 M 230 352 L 238 636" stroke={dk} strokeWidth={1.8} strokeDasharray="5 4" fill="none" />
              {/* sivri yaka */}
              <path d="M 178 333 L 150 328 L 138 374 L 170 362 Z" fill={out.top} stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
              <path d="M 222 333 L 250 328 L 262 374 L 230 362 Z" fill={out.top} stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
              <path d="M 156 336 L 146 368 M 244 336 L 254 368" stroke={dk} strokeWidth={1.6} strokeDasharray="4 3" />
              {/* omuz/göğüs bölmesi */}
              <path d="M 130 402 Q 150 408 166 406 M 234 406 Q 250 408 270 402" stroke={koyu} strokeWidth={3} fill="none" />
              <path d="M 130 410 Q 150 416 166 414 M 234 414 Q 250 416 270 410" stroke={dk} strokeWidth={1.6} strokeDasharray="4 3" fill="none" />
              {/* kapaklı göğüs cepleri */}
              {[[136, 168], [232, 264]].map(([a, b], i) => (
                <g key={i}>
                  <path d={`M ${a} 438 L ${b} 438 L ${b} 486 Q ${(a + b) / 2} 492 ${a} 486 Z`} fill="none" stroke={koyu} strokeWidth={2.6} />
                  <path d={`M ${a - 2} 420 L ${b + 2} 420 L ${b + 2} 438 L ${(a + b) / 2} 448 L ${a - 2} 438 Z`} fill={out.top} stroke={OUT} strokeWidth={2.6} strokeLinejoin="round" />
                  <path d={`M ${a + 2} 424 L ${b - 2} 424`} stroke={dk} strokeWidth={1.5} strokeDasharray="4 3" />
                  <circle cx={(a + b) / 2} cy={441} r={4} fill="#c4c9ce" stroke={OUT} strokeWidth={1.8} />
                </g>
              ))}
              {/* düğmeler (sol pat) */}
              {[506, 562].map((y) => <circle key={y} cx={164} cy={y} r={4.5} fill="#c4c9ce" stroke={OUT} strokeWidth={1.8} />)}
              {/* kalın gümüş zincir */}
              {look.zincir ? (
                <g>
                  <path d="M 180 338 Q 200 376 220 338" stroke={OUT} strokeWidth={7.5} fill="none" strokeLinecap="round" />
                  <path d="M 180 338 Q 200 376 220 338" stroke={look.zincir} strokeWidth={5} fill="none" strokeDasharray="5 2.5" strokeLinecap="round" />
                  <path d="M 182 340 Q 200 372 218 340" stroke="#ffffff" strokeWidth={1.4} fill="none" strokeDasharray="2 6" opacity={0.8} />
                </g>
              ) : null}
            </g>
          );
        })() : null}
        {t === "cardigan" ? (
          <g>
            <path d="M 176 332 Q 200 350 224 332 L 214 624 Q 200 628 186 624 Z" fill={out.accent ?? "#f2ece0"} stroke={OUT} strokeWidth={3} />
            {[420, 490, 560].map((y) => (
              <circle key={y} cx={176} cy={y} r={look.dugmeRenk ? 7 : 5} fill={look.dugmeRenk ?? out.topShade} stroke={OUT} strokeWidth={2} />
            ))}
          </g>
        ) : null}
        {t === "coat" ? (
          <g>
            <path d="M 200 330 L 200 740" stroke={OUT} strokeWidth={3} />
            <path d="M 168 330 L 200 420 L 232 330" fill={out.accent ?? "#e9e2d6"} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
            <path d="M 150 336 L 200 440 L 180 350 Z M 250 336 L 200 440 L 220 350 Z" fill={out.topShade} stroke={OUT} strokeWidth={3} />
            {[480, 560, 640].map((y) => (
              <circle key={y} cx={214} cy={y} r={5} fill={OUT} />
            ))}
          </g>
        ) : null}
        {t === "labcoat" ? (
          <g>
            <path d="M 176 330 L 200 380 L 224 330 L 216 740 L 184 740 Z" fill={out.accent ?? "#7fa7c9"} stroke={OUT} strokeWidth={3} />
            <path d="M 156 336 L 196 460 L 180 350 Z M 244 336 L 204 460 L 220 350 Z" fill="#dcdcd6" stroke={OUT} strokeWidth={3} />
            <rect x={226} y={470} width={36} height={40} fill="none" stroke={OUT} strokeWidth={3} />
            <path d="M 236 470 L 236 452" stroke="#2b5fa8" strokeWidth={5} />
            <path d="M 160 350 Q 150 460 190 470 Q 230 474 240 440" fill="none" stroke="#333" strokeWidth={5} />
            <circle cx={240} cy={440} r={10} fill="#bbb" stroke={OUT} strokeWidth={3} />
          </g>
        ) : null}
        {t === "police" ? (
          <g>
            <path d="M 222 420 l 10 -12 l 10 12 l -4 16 l -12 0 z" fill="#d9b45a" stroke={OUT} strokeWidth={2.5} />
            <rect x={128} y={598} width={144} height={22} fill="#222" />
            <rect x={190} y={598} width={22} height={22} fill="#c9a75a" />
            <rect x={130} y={338} width={40} height={10} fill={out.topShade} transform="rotate(8 150 343)" />
            <rect x={230} y={338} width={40} height={10} fill={out.topShade} transform="rotate(-8 250 343)" />
          </g>
        ) : null}
        {t === "hoodie" ? (
          <g>
            <path d="M 150 520 L 250 520 L 262 600 L 138 600 Z" fill={out.topShade} stroke={OUT} strokeWidth={3} />
            <path d="M 186 350 L 182 420 M 214 350 L 218 420" stroke="#eee" strokeWidth={4} strokeLinecap="round" />
          </g>
        ) : null}
        {t === "apron" ? (
          <g>
            <path d="M 160 400 L 240 400 L 262 700 L 138 700 Z" fill={out.accent ?? "#f3efe6"} stroke={OUT} strokeWidth={3.5} />
            <path d="M 160 400 L 182 332 M 240 400 L 218 332" stroke={out.accent ?? "#f3efe6"} strokeWidth={8} />
            <rect x={172} y={520} width={56} height={40} fill="none" stroke={OUT} strokeWidth={3} />
          </g>
        ) : null}
        <TorsoDugme look={look} skin={skin} />
        <KoruyucuGovde look={look} sirt={!!pose.sirt} />
        <TekinsizGovde look={look} />
        {look.earrings && look.hair.style !== "hijab" ? null : null}
      </g>
    );
  };

  // --- head ---
  const old = look.age === "old";
  const facePath = look.yuzSekli === "net"
    ? "M 112 150 Q 111 230 126 264 Q 150 304 188 320 Q 200 324 212 320 Q 250 304 274 264 Q 289 230 288 150 Q 282 89 200 89 Q 118 89 112 150 Z"
    : look.yuzSekli === "dolgun"
    ? "M 110 150 Q 106 238 120 276 Q 140 316 182 328 Q 200 332 218 328 Q 260 316 280 276 Q 294 238 290 150 Q 284 88 200 88 Q 116 88 110 150 Z"
    : kilo > 0
    ? "M 106 150 Q 98 250 122 294 Q 138 324 166 338 Q 200 354 234 338 Q 262 324 278 294 Q 302 250 294 150 Q 286 86 200 86 Q 114 86 106 150 Z"
    : look.yakisikli
    ? "M 114 150 Q 112 236 126 266 Q 146 304 184 314 Q 200 318 216 314 Q 254 304 274 266 Q 288 236 286 150 Q 280 90 200 90 Q 120 90 114 150 Z"
    : male
    ? "M 114 150 Q 112 250 140 286 Q 170 312 200 312 Q 230 312 260 286 Q 288 250 286 150 Q 280 90 200 90 Q 120 90 114 150 Z"
    : "M 116 150 Q 112 246 146 284 Q 174 310 200 310 Q 226 310 254 284 Q 288 246 284 150 Q 278 92 200 92 Q 122 92 116 150 Z";
  const squeezeL = 1 - Math.max(0, -yaw) * 0.3 - Math.max(0, -strong) * 0.5;
  const squeezeR = 1 - Math.max(0, yaw) * 0.3 - Math.max(0, strong) * 0.5;
  const tears = pose.tears ?? (emo === "agliyor" ? 0.8 : 0);
  const pale = pose.pale ?? (emo === "sok" ? 0.6 : 0);
  const blushAmt = (look.blush === false ? 0 : 1) * face.blush * (1 - pale);

  const kapali = !!(look.kask || look.karMaske || look.koruyucu);
  const Head = () => (
    <g>
      {look.hair.style !== "hijab" && !kapali ? (
        <>
          <ellipse cx={110 - 6 * kilo - dx * 0.4} cy={210} rx={14} ry={22} fill={skin} stroke={OUT} strokeWidth={SW} />
          <ellipse cx={290 + 6 * kilo - dx * 0.4} cy={210} rx={14} ry={22} fill={skin} stroke={OUT} strokeWidth={SW} />
          {look.earrings ? (
            <>
              <circle cx={110 - dx * 0.4} cy={238} r={6} fill={look.earrings} stroke={OUT} strokeWidth={2} />
              <circle cx={290 - dx * 0.4} cy={238} r={6} fill={look.earrings} stroke={OUT} strokeWidth={2} />
            </>
          ) : null}
        </>
      ) : null}
      <path d={facePath} fill={skin} stroke={OUT} strokeWidth={SW} />
      <path d={facePath} fill="#c9d6e0" opacity={pale * 0.45} />
      {pose.hayalet && pose.hayalet.ten > 0.01 ? <HayaletYuz ten={pose.hayalet.ten} dx={dx} facePath={facePath} uid={uid} /> : null}
      {pose.isirik && pose.isirik > 0.01 ? (
        <g opacity={Math.min(1, pose.isirik)} stroke="#2a2c3a" fill="none" strokeLinecap="round">
          {[[118, 300, 150, 250, 146, 210], [282, 300, 252, 252, 260, 214], [140, 300, 170, 270, 176, 236], [260, 296, 236, 268, 232, 244]].map(([x0, y0, x1, y1, x2, y2], i) => {
            const k = Math.min(1, pose.isirik! * 1.4 - i * 0.12);
            if (k <= 0) return null;
            return <path key={i} d={`M ${x0 + dx * 0.5} ${y0} Q ${x1 + dx} ${y1 + (1 - k) * 40} ${x0 + (x2 - x0) * k + dx} ${y0 + (y2 - y0) * k}`} strokeWidth={2.6} />;
          })}
          <path d={facePath} fill="#7a8290" stroke="none" opacity={0.22 * pose.isirik} />
        </g>
      ) : null}
      <YuzEk look={look} dx={dx} kilo={kilo} />
      {pose.mumParlak ? (
        <g opacity={Math.min(1, pose.mumParlak)}>
          {/* mum/maske parlaklığı: yüz fazla pürüzsüz ve ıslak görünür */}
          <path d={facePath} fill="#f4e6d4" opacity={0.16} />
          <ellipse cx={196 + dx} cy={128} rx={46} ry={13} fill="#ffffff" opacity={0.5} transform={`rotate(-6 ${196 + dx} 128)`} />
          <ellipse cx={150 + dx} cy={232} rx={13} ry={7} fill="#ffffff" opacity={0.42} />
          <ellipse cx={252 + dx} cy={230} rx={11} ry={6} fill="#ffffff" opacity={0.36} />
          <ellipse cx={206 + dx} cy={236} rx={5} ry={7} fill="#ffffff" opacity={0.5} />
        </g>
      ) : null}
      <path d={`M ${262 - Math.min(0, dx)} 180 Q 276 240 248 282 Q 270 270 280 230 Q 286 190 278 160 Z`} fill={look.skinShade} opacity={0.55} />
      {old ? (
        <g stroke={OUT} strokeOpacity={0.3} strokeWidth={2.5} fill="none">
          <path d={`M ${160 + dx} 126 Q ${200 + dx} 118 ${240 + dx} 126`} />
          <path d={`M ${170 + dx} 138 Q ${200 + dx} 132 ${230 + dx} 138`} />
          <path d={`M ${150 + dx} 250 Q ${156 + dx} 268 ${166 + dx} 278`} />
          <path d={`M ${250 + dx} 250 Q ${244 + dx} 268 ${234 + dx} 278`} />
        </g>
      ) : null}
      {look.facialHair === "dolgunSakal" ? (() => {
        // B18 (GENEL): kısa, dolgun, kutu kesim sakal: favoriden çeneye kesintisiz; yanakta yumuşak geçişli üst sınır,
        // dolgun bıyık ağız köşelerinden sakala bağlanır; çenede hafif taşan hacim. Yüz hattıyla kırpılır (+%3 taşma).
        const c = look.sakalRenk ?? look.hair.color;
        const yg = look.sakalYogun ?? 1;
        // yanak sınırı favoriden dik iner (elmacıklar açık), ağız köşesinin altından bıyığa bağlanır
        // kısa, kırpılmış sakal: yalnız çene hattı + çene; yanak sınırı kulak altından ağız köşesinin altına iner (yanaklar açık)
        const bolge = `M ${100 + dx} 214 L ${116 + dx} 214 Q ${120 + dx} 256 ${136 + dx} 280 Q ${150 + dx} 296 ${164 + dx} 298 L ${170 + dx} 281 Q ${184 + dx} 268 ${200 + dx} 271 Q ${216 + dx} 268 ${230 + dx} 281 L ${236 + dx} 298 Q ${250 + dx} 296 ${264 + dx} 280 Q ${280 + dx} 256 ${284 + dx} 214 L ${300 + dx} 214 L 330 420 L 70 420 Z`;
        const yumusak = `M ${100 + dx} 206 L ${114 + dx} 206 Q ${116 + dx} 250 ${132 + dx} 274 Q ${148 + dx} 290 ${164 + dx} 292 L ${170 + dx} 276 Q ${184 + dx} 264 ${200 + dx} 267 Q ${216 + dx} 264 ${230 + dx} 276 L ${236 + dx} 292 Q ${252 + dx} 290 ${268 + dx} 274 Q ${284 + dx} 250 ${286 + dx} 206 L ${300 + dx} 206 L 330 420 L 70 420 Z`;
        const tel: React.ReactNode[] = [];
        for (let i = 0; i < 90; i++) {
          const u = (i * 0.6180339) % 1, v = (i * 0.7548776) % 1;
          const x = 116 + u * 168, y = 250 + v * 100;
          if (Math.abs(x - 200) < 30 && y < 292 && y > 262) continue;
          tel.push(<path key={i} d={`M ${x + dx} ${y} l ${(x - 200) * 0.02} 3.5`} stroke="#000" strokeWidth={1.2} opacity={0.25} strokeLinecap="round" />);
        }
        return (
          <g>
            <defs>
              <clipPath id={`ds-${uid}`}><path d={facePath} transform="translate(200 220) scale(1.035) translate(-200 -220)" /></clipPath>
              <clipPath id={`dsb-${uid}`}><path d={bolge} /></clipPath>
              {/* bıyık: köşelerde yoğun, ortası çok seyrek (neredeyse yok) */}
              <linearGradient id={`bg-${uid}`} x1={166 + dx} y1="0" x2={234 + dx} y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor={c} stopOpacity={0.75 * yg} />
                <stop offset="0.25" stopColor={c} stopOpacity={0.45 * yg} />
                <stop offset="0.42" stopColor={c} stopOpacity={0.06} />
                <stop offset="0.58" stopColor={c} stopOpacity={0.06} />
                <stop offset="0.75" stopColor={c} stopOpacity={0.45 * yg} />
                <stop offset="1" stopColor={c} stopOpacity={0.75 * yg} />
              </linearGradient>
            </defs>
            <g clipPath={`url(#ds-${uid})`}>
              <path d={yumusak} fill={c} opacity={0.16 * yg} />
              <path d={bolge} fill={c} opacity={0.5 * yg} />
              <g clipPath={`url(#dsb-${uid})`}>
                {tel}
                {/* çene ortası biraz daha yoğun (keçi) */}
                <ellipse cx={200 + dx} cy={322} rx={26} ry={20} fill={c} opacity={0.18 * yg} />
              </g>
              {/* bıyık: burun altı ile üst dudak arasında; köşelerden aşağı sakala bağlanır, ortada (filtrum) hafif açık */}
              <path d={`M ${166 + dx} 284 Q ${170 + dx} 266 ${186 + dx} 260 Q ${194 + dx} 258 ${198 + dx} 262 L ${202 + dx} 262 Q ${206 + dx} 258 ${214 + dx} 260 Q ${230 + dx} 266 ${234 + dx} 284 Q ${228 + dx} 272 ${214 + dx} 269 Q ${200 + dx} 270 ${186 + dx} 269 Q ${172 + dx} 272 ${166 + dx} 284 Z`} fill={`url(#bg-${uid})`} />
              {new Array(14).fill(0).map((_, i) => { const x = 172 + i * 4.2; if (Math.abs(x - 200) < 12) return null; return <path key={`b${i}`} d={`M ${x + dx} ${263 + Math.abs(x - 200) * 0.12} l ${(x - 200) * 0.04} 5`} stroke="#000" strokeWidth={1.2} opacity={0.3} strokeLinecap="round" />; })}
            </g>
            {/* sakalın çene/çene altı dış çizgisi */}
            <g clipPath={`url(#dsb-${uid})`}>
              <path d={facePath} transform="translate(200 220) scale(1.035) translate(-200 -220)" fill="none" stroke={OUT} strokeWidth={SW} />
            </g>
          </g>
        );
      })() : null}
      {look.facialHair === "kisaSakal" ? (() => {
        const yg = look.sakalYogun ?? 0.75;
        const c = look.sakalRenk ?? look.hair.color;
        const dis = look.yuzSekli === "net" ? `M ${114 + dx} 211 Q ${115 + dx} 248 ${130 + dx} 270 Q ${156 + dx} 308 ${200 + dx} 322 Q ${244 + dx} 308 ${270 + dx} 270 Q ${285 + dx} 248 ${286 + dx} 211` : `M ${113 + dx} 214 Q ${113 + dx} 266 ${132 + dx} 292 Q ${156 + dx} 322 ${200 + dx} 330 Q ${244 + dx} 322 ${268 + dx} 292 Q ${288 + dx} 262 ${288 + dx} 196`;
        const ic = `Q ${288 + dx} 214 ${282 + dx} 214 Q ${272 + dx} 246 ${252 + dx} 268 Q ${240 + dx} 278 ${234 + dx} 286 Q ${220 + dx} 287 ${200 + dx} 287 Q ${180 + dx} 287 ${166 + dx} 286 Q ${160 + dx} 278 ${148 + dx} 268 Q ${128 + dx} 246 ${118 + dx} 214 Z`;
        const tel: React.ReactNode[] = [];
        for (let i = 0; i < 70; i++) {
          const u = (i * 0.6180339) % 1, v = ((i * 0.7548776) % 1);
          const ang = Math.PI * (0.06 + 0.88 * u);
          const r1 = 0.82 + 0.16 * v;
          const x = 200 - Math.cos(ang) * 84 * r1;
          const yy = 226 + Math.sin(ang) * 98 * r1;
          const yariGen = look.yuzSekli === "net" ? 88 - Math.max(0, yy - 246) * 0.95 : 90 - Math.max(0, yy - 270) * 0.9;
          if (Math.abs(x - 200) > yariGen - 5 || yy > 318) continue;
          if (yy < 226 || (Math.abs(x - 200) < 64 && yy < 300) || (Math.abs(x - 200) < 34 + (yy - 226) * 0.6 && yy < 298)) continue;
          tel.push(<path key={i} d={`M ${x + dx} ${yy} l ${(x - 200) * 0.03} 5`} stroke={OUT} strokeWidth={1.6} opacity={0.35 * yg} strokeLinecap="round" />);
        }
        return (
          <g>
            <path d={dis + ic} fill={c} opacity={0.5 * yg} />
            {tel}
            {/* bıyık: ince, dudak üstünde; ağız köşelerinden sakala bağlanır */}
            <path d={`M ${170 + dx} 271 Q ${186 + dx} 260 ${200 + dx} 262 Q ${214 + dx} 260 ${230 + dx} 271 L ${227 + dx} 274 Q ${200 + dx} 268 ${173 + dx} 274 Z`} fill={c} opacity={0.7 * yg} />
          </g>
        );
      })() : null}
      {look.facialHair === "stubble" || look.facialHair === "beard" ? (
        <path d={look.facialHair === "beard" ? `M 128 236 Q 132 300 200 314 Q 268 300 272 236 Q 250 262 200 268 Q 150 262 128 236 Z` : `M 128 236 Q 132 300 200 314 Q 268 300 272 236 Q 250 276 200 282 Q 150 276 128 236 Z`} fill={look.facialHair === "beard" ? look.hair.color : "#5a4a44"} opacity={look.facialHair === "beard" ? 1 : 0.22} stroke={look.facialHair === "beard" ? OUT : "none"} strokeWidth={3} />
      ) : null}
      {look.allikK !== undefined ? (
        <g opacity={blushAmt * 0.7} filter="blur(3px)">
          <ellipse cx={150 + dx} cy={240} rx={19 * look.allikK} ry={10 * look.allikK} fill="#f2a09a" />
          <ellipse cx={250 + dx} cy={240} rx={19 * look.allikK} ry={10 * look.allikK} fill="#f2a09a" />
        </g>
      ) : (
      <g opacity={blushAmt}>
        <ellipse cx={148 + dx} cy={238} rx={19} ry={10} fill="#ef8f8a" />
        <ellipse cx={252 + dx} cy={238} rx={19} ry={10} fill="#ef8f8a" />
      </g>
      )}
      {look.cil ? (
        <g fill={look.cil}>
          {/* çiller: burun köprüsü + elmacıklar; sabit sözde-rastgele dağılım */}
          {new Array(look.zarif ? 20 : 30).fill(0).map((_, i) => {
            const r1 = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, r2 = Math.abs(Math.sin(i * 78.233) * 12543.123) % 1, r3 = Math.abs(Math.sin(i * 39.425) * 9631.77) % 1;
            const yan = i % 3 === 0 ? 0 : i % 3 === 1 ? -1 : 1;
            const x = yan === 0 ? 200 + (r1 - 0.5) * 44 : 200 + yan * (30 + r1 * 44);
            const y = yan === 0 ? 214 + r2 * 22 : 216 + r2 * 30 - Math.abs(x - 200) * 0.04;
            return <circle key={i} cx={x + dx} cy={y} r={0.9 + r3 * 1.2} opacity={0.22 + r3 * 0.3} />;
          })}
        </g>
      ) : null}
      <MakyajAlt look={look} dx={dx} />
      {/* B10,5 makyaj: FAR (gül-kahve, göz kapağında; gözlerin altında çizilir) */}
      {(pose.mk?.[2] ?? 0) > 0.01 ? [160, 240].map((ex, i) => { const k = pose.mk![2]; const x = ex + dx; return <path key={`far${i}`} d={`M ${x - 31} ${190} Q ${x} ${164} ${x + 31} ${190} Q ${x} ${181} ${x - 31} ${190} Z`} fill="#c88a90" opacity={0.3 * k} />; }) : null}
      <Eye cx={160 + dx} cy={198} look={look} lookX={lookX + (0.95 - lookX) * tk} lookY={lookY + 0.25 * tk} open={eyeOpenBase * (1 - 0.3 * tk) * (1 - 0.55 * (pose.gozKis?.[0] ?? 0))} smile={face.eyeSmile && tk < 0.5} pupil={look.korkunc ? 0.38 : face.pupil} squeeze={squeezeL} uid={`${uid}l`} sok={pose.gozSok ?? 0} parilti={pose.parilti?.[0] ?? 0} bos={pose.bosGoz ?? 0} kara={pose.hayalet?.goz ?? 0} sklera={face.sklera ?? 0} />
      <Eye cx={240 + dx} cy={198} look={look} lookX={lookX + (-0.95 - lookX) * tk} lookY={lookY - 0.1 * tk} open={eyeOpenBase * (1 + 0.22 * tk) * (1 - 0.55 * (pose.gozKis?.[1] ?? 0))} smile={face.eyeSmile && tk < 0.5} pupil={look.korkunc ? 0.38 : face.pupil} squeeze={squeezeR} flip uid={`${uid}r`} sok={pose.gozSok ?? 0} parilti={pose.parilti?.[1] ?? 0} bos={pose.bosGoz ?? 0} kara={pose.hayalet?.goz ?? 0} sklera={face.sklera ?? 0} />
      <Brow cx={160 + dx} cy={160} inner={face.browInner + (-12 - face.browInner) * tkK} outer={face.browOuter + (-4 - face.browOuter) * tkK} lift={face.browLift + (8 - face.browLift) * tkK + 5 * tek} color={browColor} thick={look.kalinKas ? 12 : look.yakisikli ? 9.5 : male ? 8 : 6.5} squeeze={squeezeL} duz={face.kasDuz} ic={face.kasIc} />
      <Brow cx={240 + dx} cy={160} inner={face.browInner + (14 - face.browInner) * tkK} outer={face.browOuter + (12 - face.browOuter) * tkK} lift={face.browLift + (-16 - face.browLift) * tkK - 12 * tek} color={browColor} thick={look.kalinKas ? 12 : look.yakisikli ? 9.5 : male ? 8 : 6.5} squeeze={squeezeR} flip duz={face.kasDuz} ic={face.kasIc} />
      {/* B17 P2: korkuda alın kırışıkları (yatay, ortada) + kaş arasında kısa dikey çizgiler */}
      {(face.alin ?? 0) > 0.05 ? <g opacity={Math.min(1, face.alin ?? 0) * 0.42} fill="none" stroke={look.skinShade} strokeLinecap="round">
        <path d={`M ${178 + dx} 128 Q ${200 + dx} 122 ${222 + dx} 128`} strokeWidth={3} />
        <path d={`M ${183 + dx} 116 Q ${200 + dx} 111 ${217 + dx} 116`} strokeWidth={2.6} />
        <path d={`M ${195 + dx} 150 l -1.5 10 M ${205 + dx} 150 l 1.5 10`} stroke={OUT} strokeWidth={1.8} opacity={0.6} />
      </g> : null}
      {/* B10,5 makyaj: KAŞ (koyulaşır, dolgunlaşır), EYELINER (kanatlı, çizgi çizgi), RİMEL (kirpikler uzar) */}
      {(pose.mk?.[1] ?? 0) > 0.01 ? <g opacity={pose.mk![1]}>
        <Brow cx={160 + dx} cy={160} inner={face.browInner} outer={face.browOuter} lift={face.browLift} color="#2a1810" thick={8.5} squeeze={squeezeL} />
        <Brow cx={240 + dx} cy={160} inner={face.browInner} outer={face.browOuter} lift={face.browLift} color="#2a1810" thick={8.5} squeeze={squeezeR} flip />
      </g> : null}
      {(pose.mk?.[3] ?? 0) > 0.01 ? [-1, 1].map((sd) => {
        const k = pose.mk![3], x = (sd < 0 ? 160 : 240) + dx, ac = Math.max(0.25, eyeOpenBase);
        const y = 198 - 14 * ac;
        const d = `M ${x - sd * 18} ${y + 2} Q ${x} ${y - 6} ${x + sd * 24} ${y + 1} L ${x + sd * 31} ${y - 3}`;
        return <path key={`ln${sd}`} d={d} stroke="#2a1418" strokeWidth={2.8} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${k} 1`} />;
      }) : null}
      {(pose.mk?.[4] ?? 0) > 0.01 ? [-1, 1].map((sd) => {
        const k = pose.mk![4], x = (sd < 0 ? 160 : 240) + dx, ac = Math.max(0.25, eyeOpenBase);
        const y = 198 - 14 * ac;
        return <g key={`rm${sd}`} opacity={Math.min(1, k * 1.5)}>{[0.1, 0.35, 0.6, 0.85].map((q, i) => { const px = x - sd * 22 + sd * 44 * q, py = y + 1 - 7 * Math.sin(q * Math.PI); const L = 5 + 9 * k * (0.6 + q * 0.6); return <path key={i} d={`M ${px} ${py} q ${sd * 3} ${-L * 0.6} ${sd * L * 0.55} ${-L}`} stroke="#140c10" strokeWidth={2.6} fill="none" strokeLinecap="round" />; })}</g>;
      }) : null}
      <path d={`M ${202 + dx * 1.3} ${214 - 6 * tk} Q ${196 + dx * 1.5 - Math.abs(yaw) * 6 * Math.sign(yaw || 1) - 8 * tk} ${236 - 8 * tk} ${204 + dx * 1.3 + 6 * tk} ${244 - 9 * tk}`} fill="none" stroke={OUT} strokeWidth={3.5} strokeLinecap="round" />
      {tk > 0.05 ? (
        // taklit: burun kıvrık (sırt kırışıkları, kalkık burun kanatları)
        <g opacity={Math.min(1, tk * 1.4)} stroke={OUT} strokeLinecap="round" fill="none">
          <path d={`M ${190 + dx} 196 Q ${200 + dx} 191 ${212 + dx} 197`} strokeWidth={2.6} />
          <path d={`M ${188 + dx} 205 Q ${201 + dx} 199 ${214 + dx} 206`} strokeWidth={2.6} />
          <path d={`M ${186 + dx} 231 Q ${180 + dx} 222 ${192 + dx} 219`} strokeWidth={3} />
          <path d={`M ${220 + dx} 230 Q ${227 + dx} 220 ${214 + dx} 217`} strokeWidth={3} />
          <ellipse cx={194 + dx} cy={232} rx={4} ry={2.6} fill={OUT} stroke="none" />
          <ellipse cx={214 + dx} cy={231} rx={4} ry={2.6} fill={OUT} stroke="none" />
        </g>
      ) : null}
      {look.mole ? <circle cx={236 + dx} cy={262} r={3} fill="#5a3a2a" /> : null}
      {look.gercekci ? (
        <g pointerEvents="none">
          {/* elmacık altı gölgesi, burun yanı, göz kapağı kıvrımı, ince göz altı, alın parlaması */}
          <ellipse cx={136 + dx} cy={238} rx={10} ry={24} fill="#7a4a30" opacity={0.06} transform={`rotate(-18 ${136 + dx} 238)`} />
          <ellipse cx={264 + dx} cy={238} rx={10} ry={24} fill="#7a4a30" opacity={0.06} transform={`rotate(18 ${264 + dx} 238)`} />
          <path d={`M ${192 + dx * 1.3} 206 Q ${188 + dx * 1.3} 222 ${190 + dx * 1.3} 236`} stroke="#8a5a40" strokeWidth={5} opacity={0.12} fill="none" strokeLinecap="round" />
          {[160, 240].map((x, i) => <g key={x}>
            <path d={`M ${x + dx - 22} ${183} Q ${x + dx} ${175} ${x + dx + 22} ${183}`} stroke={OUT} strokeWidth={1.6} opacity={0.22} fill="none" strokeLinecap="round" />
            <path d={`M ${x + dx - (i ? 6 : 16)} ${214} Q ${x + dx} ${219} ${x + dx + (i ? 16 : 6)} ${214}`} stroke="#8a5a40" strokeWidth={1.8} opacity={0.35} fill="none" strokeLinecap="round" />
          </g>)}
          <ellipse cx={186 + dx} cy={118} rx={30} ry={10} fill="#ffffff" opacity={0.12} />
          <ellipse cx={204 + dx * 1.3} cy={232} rx={6} ry={4} fill="#ffffff" opacity={0.2} />
        </g>
      ) : null}
      {look.keskinCene ? (
        <g pointerEvents="none" fill="none" strokeLinecap="round">
          {/* çene kenarı ve ucu: ışık soldan; sağ çene hattında gölge, çene ucunda yatay gölge çukuru */}
          <path d={`M ${262 + dx} 262 Q ${258 + dx} 296 ${226 + dx} 320`} stroke="#7a4a30" strokeWidth={7} opacity={0.1} />
          <path d={`M ${138 + dx} 262 Q ${142 + dx} 296 ${174 + dx} 320`} stroke="#7a4a30" strokeWidth={5} opacity={0.06} />
          <path d={`M ${190 + dx * 1.2} 316 Q ${200 + dx * 1.2} 320 ${210 + dx * 1.2} 316`} stroke="#7a4a30" strokeWidth={3} opacity={0.22} />
          {/* burun sırtı ışığı */}
          <path d={`M ${201 + dx * 1.3} 196 L ${202 + dx * 1.3} 228`} stroke="#ffffff" strokeWidth={3} opacity={0.16} />
        </g>
      ) : null}
      {look.dudakYay ? (
        <g pointerEvents="none" fill="none" strokeLinecap="round">
          <path d={`M ${190 + dx * 1.1} 268 Q ${195 + dx * 1.1} 263 ${200 + dx * 1.1} 267 Q ${205 + dx * 1.1} 263 ${210 + dx * 1.1} 268`} stroke="#a0605a" strokeWidth={1.8} opacity={0.55} />
          <path d={`M ${194 + dx * 1.1} 286 Q ${200 + dx * 1.1} 289 ${206 + dx * 1.1} 286`} stroke="#ffffff" strokeWidth={2.2} opacity={0.3} />
        </g>
      ) : null}
      {look.alinBen ? <circle cx={246 + dx} cy={133} r={1.8} fill="#9a6450" opacity={0.9} /> : null}
      {look.genisBurun ? (
        <g stroke={OUT} strokeWidth={2.6} fill="none" strokeLinecap="round" opacity={0.75}>
          <path d={`M ${186 + dx * 1.3} 226 Q ${180 + dx * 1.3} 238 ${190 + dx * 1.3} 244`} />
          <path d={`M ${218 + dx * 1.3} 226 Q ${224 + dx * 1.3} 238 ${214 + dx * 1.3} 244`} />
          <ellipse cx={202 + dx * 1.3} cy={236} rx={9} ry={6} fill="#ffffff" stroke="none" opacity={0.18} />
        </g>
      ) : null}
      {pose.yaprak ? (
        <g transform={`rotate(-8 ${200 + dx} 140)`}>
          <path d={`M ${120 + dx} 150 Q ${200 + dx} 96 ${290 + dx} 140 Q ${206 + dx} 176 ${120 + dx} 150 Z`} fill="#5f8a3a" stroke="#2e4a1e" strokeWidth={3} />
          <path d={`M ${126 + dx} 150 Q ${206 + dx} 136 ${286 + dx} 141`} stroke="#9cc46a" strokeWidth={3} fill="none" />
          {[150, 180, 210, 240, 265].map((x2) => <path key={x2} d={`M ${x2 + dx} ${148 - (x2 - 150) * 0.06} l 10 -16 M ${x2 + dx} ${148 - (x2 - 150) * 0.06} l 12 12`} stroke="#9cc46a" strokeWidth={2} />)}
          <circle cx={230 + dx} cy={136} r={3.5} fill="#e8f6ff" opacity={0.9} />
        </g>
      ) : null}
      {look.sivilce && (pose.mk?.[0] ?? 0) < 0.995 ? (
        <g opacity={1 - (pose.mk?.[0] ?? 0)}>
          {(() => {
            // B11 P2: sıkma: sik 0..1 (başparmaklar yaklaşır, deri büzüşür), beyaz 0..1 (uç beyazlar, şişer), bitti (patladı: kırmızı iz)
            const sik = pose.sivSik ?? 0, bey = pose.sivBeyaz ?? 0, bit = pose.sivBitti ?? 0;
            const sx = 252 + dx, sy = 240;
            const ger = 1 + 0.35 * sik;   // sıkınca yukarı doğru şişer
            // B12: bitti = 2 -> 1-2 gün önce patlatılmış, kremli, üstüne fondöten: yalnız ufak, soluk pembe iz
            if (bit > 1.5) return (
              <g>
                <ellipse cx={sx} cy={sy} rx={9} ry={7} fill="#e8a092" opacity={0.28} />
                <circle cx={sx + 1} cy={sy + 1} r={2.4} fill="#c98478" opacity={0.45} />
              </g>
            );
            return bit > 0.5 ? (
              <g>
                <ellipse cx={sx} cy={sy} rx={19} ry={15} fill="#e85a54" opacity={0.6} />
                <circle cx={sx} cy={sy} r={6} fill="#c83a34" stroke="#8a2420" strokeWidth={1.2} />
                <circle cx={sx} cy={sy} r={2.5} fill="#7a1a18" />
              </g>
            ) : (
              <g>
                <ellipse cx={sx} cy={sy} rx={17 + 6 * sik} ry={14 + 3 * sik} fill="#e8706a" opacity={0.45 + 0.3 * sik} />
                {sik > 0.05 ? [-1, 1].map((k) => <path key={k} d={`M ${sx + k * (30 - 14 * sik)} ${sy - 14} Q ${sx + k * (22 - 10 * sik)} ${sy} ${sx + k * (30 - 14 * sik)} ${sy + 14}`} stroke="#c88a70" strokeWidth={2} fill="none" opacity={sik} />) : null}
                <ellipse cx={sx} cy={sy - 2 * sik} rx={9} ry={9 * ger} fill="#d8524a" stroke="#9a2e28" strokeWidth={1.5} />
                <ellipse cx={sx - 1} cy={sy - 2 - 4 * sik} rx={4 + 3.5 * bey} ry={(4 + 3.5 * bey) * (1 + 0.3 * sik)} fill="#fbf2d8" stroke={bey > 0.3 ? "#e8d8a0" : "none"} strokeWidth={1} />
                <circle cx={sx - 3} cy={sy - 5 - 4 * sik} r={1.6 + bey} fill="#ffffff" />
              </g>
            );
          })()}
          {/* B11 P2: iki başparmak (sağ ve sol) sivilceyi iki yandan sıkar; tırnaklar pembe ojeli */}
          {(pose.basParmak ?? 0) > 0.01 ? [-1, 1].map((k) => {
            const sik = pose.sivSik ?? 0, g = pose.basParmak ?? 0;
            const tx = 252 + dx + k * (46 - 14 * sik), ty = 250 + 120 * (1 - g);   // uçlar asla birleşmez
            return (
              <g key={`bp${k}`} transform={`translate(${tx} ${ty}) rotate(${k * -28})`}>
                {/* el (yumruk) aşağıda, başparmak yukarı: kısa, eklem çizgili */}
                <path d={`M ${-k * 6 - 34} 70 Q ${-k * 6 - 40} 40 ${-k * 4 - 14} 34 Q ${k * 10} 30 ${k * 14 + 28} 46 Q ${k * 16 + 40} 80 ${k * 10 + 30} 110 L ${-k * 6 - 30} 112 Z`} fill={skin} stroke={OUT} strokeWidth={2.5} strokeLinejoin="round" />
                {[0, 1, 2].map((j) => <path key={j} d={`M ${-k * 6 - 26 + j * 18} 62 q 6 -6 12 0`} stroke={look.skinShade} strokeWidth={2} fill="none" />)}
                <path d="M -14 -10 Q -15 -30 0 -32 Q 15 -30 14 -10 L 16 42 Q 0 50 -16 42 Z" fill={skin} stroke={OUT} strokeWidth={2.5} strokeLinejoin="round" />
                <path d="M -8 -22 Q 0 -30 8 -22 Q 8 -10 0 -8 Q -8 -10 -8 -22 Z" fill="#ff8fb3" stroke={OUT} strokeWidth={1.5} />
                <path d="M -10 14 Q 0 19 10 14" stroke={look.skinShade} strokeWidth={2} fill="none" />
              </g>
            );
          }) : null}
          {pose.krem ? <path d={`M ${236 + dx} 236 Q ${246 + dx} 224 ${264 + dx} 232 Q ${272 + dx} 246 ${256 + dx} 252 Q ${238 + dx} 252 ${236 + dx} 236 Z`} fill="#f8f6f0" opacity={0.92} stroke="#d8d4c8" strokeWidth={1.5} /> : null}
        </g>
      ) : null}
      {(pose.mk?.[5] ?? 0) > 0.01 ? [148, 252].map((x, i) => <ellipse key={`al${i}`} cx={x + dx} cy={246} rx={27} ry={14} fill="#ff6f8f" opacity={0.42 * pose.mk![5]} />) : null}
      {(pose.mk?.[6] ?? 0) > 0.01 ? <g opacity={pose.mk![6]}>
        {[[134, 226, -1], [266, 228, 1]].map(([x, y, sd], i) => <path key={`is${i}`} d={`M ${x + dx} ${y} q ${sd * 10} -8 ${sd * 24} -6`} stroke="#ffffff" strokeWidth={4} fill="none" opacity={0.75} strokeLinecap="round" />)}
        <path d={`M ${200 + dx} ${210} l 0 26`} stroke="#ffffff" strokeWidth={3} opacity={0.55} strokeLinecap="round" />
      </g> : null}
      {(pose.oksijen ?? 0) > 0.01 ? (() => {
        // B11: oksijen maskesi (şeffaf yeşilimsi silikon, sert kenar, burun klipsi), kulaklara lastik, alttan boğumlu hortum; nefeste buğulanır
        const k = pose.oksijen!, ph = pose.maskeBugu ?? Math.max(0, Math.sin(frame * 0.085)), bug = 0.1 + 0.42 * ph * ph;
        const x = 200 + dx;
        return (
          <g opacity={Math.min(1, k * 1.5)}>
            <path d={`M ${x - 48} 250 Q ${x - 80} 236 108 222 M ${x + 48} 250 Q ${x + 80} 236 292 222`} stroke="#eef2f0" strokeWidth={6} opacity={0.95} fill="none" />
            <path d={`M ${x - 48} 250 Q ${x - 80} 236 108 222 M ${x + 48} 250 Q ${x + 80} 236 292 222`} stroke="#9aa8a4" strokeWidth={1.6} opacity={0.8} fill="none" />
            <path d={`M ${x} 214 Q ${x + 42} 218 ${x + 51} 258 Q ${x + 49} 302 ${x} 316 Q ${x - 49} 302 ${x - 51} 258 Q ${x - 42} 218 ${x} 214 Z`} fill="#bfe6d6" fillOpacity={0.42} stroke="#3e7a6a" strokeWidth={4.5} />
            <path d={`M ${x} 222 Q ${x + 36} 226 ${x + 43} 258 Q ${x + 41} 296 ${x} 306 Q ${x - 41} 296 ${x - 43} 258 Q ${x - 36} 226 ${x} 222 Z`} fill="none" stroke="#e8fff6" strokeWidth={2.5} opacity={0.7} />
            <ellipse cx={x} cy={276 - 6 * ph} rx={30 + 8 * ph} ry={22 + 10 * ph} fill="#ffffff" opacity={bug} />
            <path d={`M ${x - 14} 216 Q ${x} 210 ${x + 14} 216`} stroke="#b8c4c8" strokeWidth={5} fill="none" strokeLinecap="round" />
            <path d={`M ${x - 26} 232 Q ${x - 34} 254 ${x - 22} 280`} stroke="#ffffff" strokeWidth={5} opacity={0.75} fill="none" strokeLinecap="round" />
            <path d={`M ${x + 30} 240 Q ${x + 34} 256 ${x + 30} 270`} stroke="#ffffff" strokeWidth={3} opacity={0.45} fill="none" strokeLinecap="round" />
            <rect x={x - 13} y={306} width={26} height={18} rx={5} fill="#8fc4b0" stroke="#3e7a6a" strokeWidth={3} />
            <path d={`M ${x} 324 Q ${x + 12} 384 ${x - 6} 470`} stroke="#3e7a6a" strokeWidth={14} fill="none" opacity={0.9} strokeLinecap="round" />
            <path d={`M ${x} 324 Q ${x + 12} 384 ${x - 6} 470`} stroke="#d4eee4" strokeWidth={10} fill="none" strokeLinecap="round" />
            <path d={`M ${x} 324 Q ${x + 12} 384 ${x - 6} 470`} stroke="#9cc8b8" strokeWidth={10} fill="none" strokeDasharray="2.5 6" />
          </g>
        );
      })() : null}
      {look.facialHair === "mustache" || look.facialHair === "beard" ? (
        look.biyikTip === "ince"
          ? <path d={`M ${167 + dx} 251 Q ${183 + dx} 249 ${200 + dx} 255 Q ${217 + dx} 249 ${233 + dx} 251 Q ${226 + dx} 258 ${214 + dx} 258 Q ${206 + dx} 257 ${200 + dx} 259 Q ${194 + dx} 257 ${186 + dx} 258 Q ${174 + dx} 258 ${167 + dx} 251 Z`} fill={look.hair.color} stroke={OUT} strokeWidth={1.8} />
          : look.biyikTip === "duz"
          ? <path d={`M ${154 + dx} 262 Q ${176 + dx} 250 ${200 + dx} 254 Q ${224 + dx} 250 ${246 + dx} 262 Q ${238 + dx} 272 ${222 + dx} 270 Q ${210 + dx} 268 ${200 + dx} 271 Q ${190 + dx} 268 ${178 + dx} 270 Q ${162 + dx} 272 ${154 + dx} 262 Z`} fill={look.hair.color} stroke={OUT} strokeWidth={3} />
          : <path d={`M ${160 + dx} 274 Q ${200 + dx} 246 ${240 + dx} 274 Q ${224 + dx} 268 ${200 + dx} 264 Q ${176 + dx} 268 ${160 + dx} 274 Z`} fill={look.hair.color} stroke={OUT} strokeWidth={3} />
      ) : null}
      {look.facialHair === "goatee" ? <path d={`M ${186 + dx} 292 Q ${200 + dx} 312 ${214 + dx} 292 L ${210 + dx} 302 Q ${200 + dx} 306 ${190 + dx} 302 Z`} fill={look.hair.color} stroke={OUT} strokeWidth={3} /> : null}
      {look.korkunc ? (
        <g>
          {/* çökük göz çukurları (gözlerin üstüne binen gölge halkası) */}
          {[160, 240].map((x) => <ellipse key={x} cx={x + dx} cy={204} rx={36} ry={28} fill="#1e1018" opacity={0.3} />)}
          {[160, 240].map((x) => <path key={`k${x}`} d={`M ${x - 30 + dx} 228 Q ${x + dx} 246 ${x + 30 + dx} 228`} stroke="#3a1e2a" strokeWidth={6} fill="none" opacity={0.6} />)}
          {/* kanlı göz damarları */}
          {[160, 240].map((x) => <path key={`d${x}`} d={`M ${x - 22 + dx} 196 l 8 2 l 4 -3 M ${x + 22 + dx} 200 l -9 -1 l -3 4 M ${x - 18 + dx} 206 l 7 -1`} stroke="#c0282a" strokeWidth={1.6} fill="none" opacity={0.85} />)}
          {/* yüzü çapraz kesen dikişli yara */}
          <path d={`M ${126 + dx} 140 Q ${158 + dx} 210 ${196 + dx} 300`} stroke="#6a2a2a" strokeWidth={7} fill="none" strokeLinecap="round" />
          <path d={`M ${126 + dx} 140 Q ${158 + dx} 210 ${196 + dx} 300`} stroke="#b86a6a" strokeWidth={2.5} fill="none" strokeLinecap="round" />
          {[0.15, 0.32, 0.5, 0.68, 0.85].map((q, i) => {
            const x = 126 + (196 - 126) * q + dx, y = 140 + (300 - 140) * q;
            return <path key={i} d={`M ${x - 9} ${y - 3} L ${x + 9} ${y + 3}`} stroke="#2a1414" strokeWidth={2.5} />;
          })}
          {/* yanak çukurları */}
          <path d={`M ${128 + dx} 236 Q ${138 + dx} 262 ${150 + dx} 270 M ${272 + dx} 236 Q ${262 + dx} 262 ${250 + dx} 270`} stroke="#4a3a3a" strokeWidth={4} fill="none" opacity={0.45} />
        </g>
      ) : null}
      {(() => {
        const agiz = (
          <>
            <g transform={look.agizOlcek ? `translate(${200 + dx * 1.1} ${274 + 2 * yk}) scale(${look.agizOlcek}) translate(${-(200 + dx * 1.1)} ${-(274 + 2 * yk)})` : undefined}>
              {!vis && (pose.aglaAgiz !== undefined || hcK > 0) ? (
                <AglaAgiz o={Math.max(0, Math.min(1, (pose.aglaAgiz ?? 0.45 * hcK) + 0.5 * hcVer - 0.45 * hcSpaz))} cx={200 + dx * 1.1} cy={274 + 2 * yk} frame={frame} titre={0.6 + hcK} />
              ) : (
                <>{look.dolgunDudak && !vis && ["line", "flat", "tight"].includes(face.mouth) && !((pose.opucuk ?? 0) > 0.5) && hikK <= 0.1 ? (
                  // kapalı, dolgun, doğal dudaklar (yakışıklı erkek): ince üst dudak, dolgun alt dudak, ortada yumuşak çizgi
                  <g>
                    <path d={`M ${181 + dx * 1.1} ${276 + 2 * yk} Q ${191 + dx * 1.1} ${268 + 2 * yk} ${200 + dx * 1.1} ${271 + 2 * yk} Q ${209 + dx * 1.1} ${268 + 2 * yk} ${219 + dx * 1.1} ${276 + 2 * yk} Q ${200 + dx * 1.1} ${278 + 2 * yk} ${181 + dx * 1.1} ${276 + 2 * yk} Z`} fill={look.dudakRenk?.[0] ?? "#c4887c"} />
                    <path d={`M ${182 + dx * 1.1} ${277 + 2 * yk} Q ${200 + dx * 1.1} ${292 + 2 * yk} ${218 + dx * 1.1} ${277 + 2 * yk} Q ${200 + dx * 1.1} ${280 + 2 * yk} ${182 + dx * 1.1} ${277 + 2 * yk} Z`} fill={look.dudakRenk?.[1] ?? "#d79a8e"} />
                    <path d={`M ${180 + dx * 1.1} ${276.5 + 2 * yk} Q ${200 + dx * 1.1} ${280 + 2 * yk} ${220 + dx * 1.1} ${276.5 + 2 * yk}`} stroke={OUT} strokeWidth={2.6} fill="none" strokeLinecap="round" />
                    <ellipse cx={197 + dx * 1.1} cy={284 + 2 * yk} rx={6} ry={1.8} fill="#f2d0c4" opacity={0.6} />
                  </g>
                ) :                 <Mouth viseme={vis} rest={(hikK > 0.1 || (pose.opucuk ?? 0) > 0.5) && !vis ? "o" : yk > 0.15 ? "tight" : face.mouth} cx={200 + dx * 1.1} cy={274 + 2 * yk} amp={amp} scream={emo === "dehset"} ruj={pose.mk?.[7]} parlak={pose.mk?.[8]} opucuk={(pose.opucuk ?? 0) > 0.5 && !vis} />}</>
              )}
            </g>
            <MakyajUst look={look} dx={dx} mouthX={200 + dx * 1.1} mouthY={274 + 2 * yk} konusuyor={!!vis && vis !== "X"} restMouth={face.mouth} />
            {pose.hayalet && pose.hayalet.dudak > 0.3 ? (
              <g opacity={Math.min(1, (pose.hayalet.dudak - 0.3) / 0.6)} stroke="#3e3c44" strokeWidth={1.7} fill="none" strokeLinecap="round">
                {[-20, -9, 2, 12, 21].map((ox, i) => <path key={i} d={`M ${200 + dx * 1.1 + ox} ${274 + 2 * yk - 7 + (i % 2) * 3} l ${i % 2 ? 2 : -1.5} 5 l ${i % 2 ? -1.5 : 2} 5`} />)}
              </g>
            ) : null}
          </>
        );
        if (pose.cigne !== undefined) {
          // B9: çiğneme: çene ritmik iner-kalkar (ağız kapalı, gerili), dudaklar yana kayar
          const mx = 200 + dx * 1.1, my = 274 + 2 * yk;
          const c = Math.sin(pose.cigne * 2 * Math.PI * 2.1), yk2 = pose.yanak ?? 0;
          return <g transform={`translate(${mx + 3 * yk2 * Math.sin(pose.cigne * 6.6)} ${my + 5 * yk2 * Math.max(0, c)}) scale(${1 + 0.1 * yk2 * c} ${1 - 0.25 * yk2 * Math.max(0, c)}) translate(${-mx} ${-my})`}>{agiz}</g>;
        }
        if (tk > 0.01) {
          const mx = 200 + dx * 1.1, my = 274 + 2 * yk;
          return <g transform={`translate(${mx + 16 * tk} ${my - 4 * tk}) rotate(${-15 * tk}) skewX(${-12 * tk}) scale(${1 + 0.12 * tk} ${1 - 0.08 * tk}) translate(${-mx} ${-my})`}>{agiz}</g>;
        }
        return pose.dudakTitre ? (
          <g transform={`translate(${200 + dx * 1.1} ${274 + 2 * yk + 1.6 * pose.dudakTitre * Math.sin(frame * 2.3)}) scale(${1 + 0.07 * pose.dudakTitre * Math.sin(frame * 3.1)} ${1 + 0.12 * pose.dudakTitre * Math.sin(frame * 2.7 + 1)}) translate(${-(200 + dx * 1.1)} ${-(274 + 2 * yk)})`}>
            {agiz}
          </g>
        ) : (
          agiz
        );
      })()}
      {pose.yanak && pose.yanak > 0.01 ? (() => {
        // B9: yanaklar dolu (çiğnerken sırayla şişer)
        const ph = pose.cigne ?? 0, a = pose.yanak;
        const l = a * (0.75 + 0.25 * Math.sin(ph * 6.6)), r = a * (0.75 + 0.25 * Math.sin(ph * 6.6 + 2.2));
        return (
          <g>
            <path d={`M ${132 + dx} ${222} Q ${118 + dx - 16 * l} ${262} ${150 + dx} ${292 + 6 * l}`} fill={look.skin} stroke={OUT} strokeWidth={4} />
            <path d={`M ${268 + dx} ${222} Q ${282 + dx + 16 * r} ${262} ${250 + dx} ${292 + 6 * r}`} fill={look.skin} stroke={OUT} strokeWidth={4} />
            <ellipse cx={146 + dx - 6 * l} cy={256} rx={14} ry={9} fill="#ef8f8a" opacity={0.35 * l} />
            <ellipse cx={254 + dx + 6 * r} cy={256} rx={14} ry={9} fill="#ef8f8a" opacity={0.35 * r} />
          </g>
        );
      })() : null}
      {pose.agizPara && pose.agizPara > 0.01 ? (
        // B9: ağız kenarından sarkan yeşil banknot ucu (çiğnendikçe içeri çekilir)
        <g transform={`translate(${214 + dx * 1.1} ${280}) rotate(${18 + 10 * Math.sin((pose.cigne ?? 0) * 13)})`} opacity={Math.min(1, pose.agizPara * 3)}>
          <path d={`M 0 -6 L ${30 * pose.agizPara} -10 L ${34 * pose.agizPara} 8 L ${4} 10 Z`} fill="#3a9058" stroke={OUT} strokeWidth={2.5} />
          <path d={`M 6 -2 L ${28 * pose.agizPara} -4`} stroke="#a8e0b8" strokeWidth={1.5} opacity={0.8} />
          <text x={9} y={6} fontSize={8} fontWeight={900} fontFamily="Arial, sans-serif" fill="#effff4">200</text>
        </g>
      ) : null}
      {(pose.sakizBalon ?? 0) > 0.01 || (pose.sakizPatla ?? 0) > 0.01 ? (() => {
        // B17 P4 (GENEL): sakız balonu: büzülmüş dudakların önünde pembe, yarı saydam balon; patlayınca dudak çevresine yapışan parçalar (geri çekilir)
        const b = Math.min(1, pose.sakizBalon ?? 0), pp = Math.min(1, pose.sakizPatla ?? 0);
        const cx = 200 + dx * 1.1, cy = 281;
        const r = 7 + 72 * b;
        const PEMBE = "#f58fb8", KOYU = "#c85a88";
        return (
          <g>
            {b > 0.01 && pp < 0.02 ? (
              <g>
                <ellipse cx={cx} cy={cy + 1} rx={11} ry={7} fill={KOYU} stroke={OUT} strokeWidth={3} />
                <circle cx={cx + r * 0.08} cy={cy + r * 0.12} r={r} fill={PEMBE} fillOpacity={0.88} stroke={KOYU} strokeWidth={2.4} />
                <ellipse cx={cx - r * 0.34} cy={cy - r * 0.3} rx={r * 0.22} ry={r * 0.13} fill="#ffffff" opacity={0.55} transform={`rotate(-30 ${cx - r * 0.34} ${cy - r * 0.3})`} />
                <path d={`M ${cx + r * 0.45} ${cy + r * 0.5} Q ${cx + r * 0.62} ${cy + r * 0.2} ${cx + r * 0.6} ${cy - r * 0.1}`} stroke="#ffffff" strokeWidth={2} fill="none" opacity={0.3} />
              </g>
            ) : null}
            {pp > 0.01 ? (
              <g opacity={Math.max(0, 1 - Math.max(0, pp - 0.55) / 0.45)}>
                {[[-26, -6, 15], [22, -9, 13], [-14, 12, 12], [16, 14, 14], [0, -14, 10], [-34, 8, 8], [32, 6, 9]].map(([ox, oy, rr], i) => {
                  const k = 1 - pp * 0.75;
                  const x = cx + ox * k, y = cy + oy * k;
                  return <path key={i} d={`M ${x - rr * k} ${y} Q ${x - rr * 0.4 * k} ${y - rr * 0.8 * k} ${x + rr * 0.2 * k} ${y - rr * 0.4 * k} Q ${x + rr * k} ${y - rr * 0.1 * k} ${x + rr * 0.5 * k} ${y + rr * 0.6 * k} Q ${x - rr * 0.3 * k} ${y + rr * 0.7 * k} ${x - rr * k} ${y} Z`} fill={PEMBE} stroke={KOYU} strokeWidth={1.8} opacity={0.92} />;
                })}
              </g>
            ) : null}
          </g>
        );
      })() : null}
      {pose.sirit && pose.sirit > 0.01 ? (
        // B9: gülümseme kulaklara uzar (ince mürekkep çizgisi + koyu yarık; yalnız 1-2 karede)
        <g opacity={Math.min(1, pose.sirit * 1.4)}>
          <path d={`M ${174 + dx} 278 Q ${150 + dx - 6 * pose.sirit} ${268 - 4 * pose.sirit} ${122 + dx - 4 * pose.sirit} ${224 - 10 * pose.sirit}`} stroke="#2a0c10" strokeWidth={3.2} fill="none" strokeLinecap="round" />
          <path d={`M ${226 + dx} 278 Q ${250 + dx + 6 * pose.sirit} ${268 - 4 * pose.sirit} ${278 + dx + 4 * pose.sirit} ${224 - 10 * pose.sirit}`} stroke="#2a0c10" strokeWidth={3.2} fill="none" strokeLinecap="round" />
          <path d={`M ${176 + dx} 279 Q ${200 + dx} ${292 + 8 * pose.sirit} ${224 + dx} 279 Q ${200 + dx} 286 ${176 + dx} 279 Z`} fill="#1a0608" />
          {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${184 + i * 8 + dx} 281 l 3 ${5 + pose.sirit! * 3} l 3 ${-5 - pose.sirit! * 3} Z`} fill="#f4eee0" />)}
        </g>
      ) : null}
      {look.korkunc && (face.mouth === "smirk" || face.mouth === "smile" || face.mouth === "grin") && !vis ? (
        <g>
          {/* gülümsemede sivri, sararmış dişler ve çatlak dudak */}
          <path d={`M ${176 + dx} 278 Q ${200 + dx} 292 ${226 + dx} 276 L ${222 + dx} 286 Q ${200 + dx} 300 ${180 + dx} 288 Z`} fill="#2a0c0c" stroke={OUT} strokeWidth={2.5} />
          {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M ${182 + i * 7 + dx} ${280 + Math.abs(i - 2.5) * 0.8} l 3.5 8 l 3.5 -8 Z`} fill="#d8cc9a" stroke="#6a5a3a" strokeWidth={1} />)}
          <path d={`M ${196 + dx} 274 l 2 6 l -2 4`} stroke="#8a2a2a" strokeWidth={1.5} fill="none" />
        </g>
      ) : null}
      {tears > 0 && pose.yasGercek ? (
        // B17 P2 (GENEL): gerçekçi gözyaşı: alt kapakta ıslak parlak çizgi + iç köşede birikme; tears > 0,6: yanakta ince, parlak, şeffaf iz
        <g>
          {[[160 + dx, 1], [240 + dx, -1]].map(([x, sd], i) => {
            const kk = Math.min(1, tears / 0.6), iz = Math.max(0, Math.min(1, (tears - 0.6) / 0.4));
            const len = 8 + 46 * iz;
            return <g key={i}>
              <path d={`M ${x - 17} 213 Q ${x} 220 ${x + 17} 212`} stroke="#ffffff" strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.75 * kk} />
              <ellipse cx={x + sd * 15} cy={212} rx={3.2} ry={2.4} fill="#ffffff" opacity={0.55 * kk} />
              {iz > 0.02 ? <g opacity={iz}>
                <path d={`M ${x + sd * 13} 216 Q ${x + sd * 15} ${216 + len * 0.5} ${x + sd * 12} ${216 + len}`} stroke={look.skinShade} strokeWidth={3.2} fill="none" strokeLinecap="round" opacity={0.5} />
                <path d={`M ${x + sd * 12.2} 217 Q ${x + sd * 14.2} ${216 + len * 0.5} ${x + sd * 11.2} ${215 + len}`} stroke="#ffffff" strokeWidth={1.3} fill="none" strokeLinecap="round" opacity={0.85} />
                <ellipse cx={x + sd * 12} cy={217 + len} rx={2.4} ry={3} fill="#ffffff" opacity={0.6} />
              </g> : null}
            </g>;
          })}
        </g>
      ) : tears > 0 ? (
        <g opacity={Math.min(1, tears * 2)}>
          {[160 + dx - 12, 240 + dx + 12].map((x, i) => {
            const len = tears * 70 + ((frame + i * 9) % 30) * 0.4;
            return (
              <path key={i} d={`M ${x - 3} 214 Q ${x - 6} ${214 + len} ${x} ${220 + len} Q ${x + 5} ${214 + len} ${x + 3} 214 Z`} fill="#bfe3ff" stroke="#7fb6dd" strokeWidth={2} />
            );
          })}
          <path d={`M ${138 + dx} 210 Q ${160 + dx} 220 ${182 + dx} 210 M ${218 + dx} 210 Q ${240 + dx} 220 ${262 + dx} 210`} stroke="#bfe3ff" strokeWidth={4} fill="none" strokeLinecap="round" />
        </g>
      ) : null}
      {pose.sweat ? <path d={`M ${280} 140 q -7 16 0 22 q 7 -6 0 -22 z`} fill="#bfe3ff" stroke="#6fa8cf" strokeWidth={2} /> : null}
      {pose.kanSicra && pose.kanSicra > 0.01 ? (
        <g opacity={Math.min(1, pose.kanSicra * 1.5)}>
          {[[236, 210, 7], [252, 232, 5], [228, 246, 4], [262, 208, 4], [218, 196, 3], [270, 240, 3], [244, 262, 6], [206, 226, 3], [258, 150, 4], [240, 136, 3], [190, 270, 3], [276, 196, 2.5], [230, 178, 2.5]].map(([x, y, r], i) => (
            <circle key={i} cx={x + dx} cy={y} r={r * (0.6 + 0.4 * Math.min(1, pose.kanSicra! * 2))} fill={i % 3 ? "#8a0c14" : "#a8141c"} />
          ))}
          <path d={`M ${244 + dx} ${262} q 2 ${18 * pose.kanSicra} -1 ${34 * pose.kanSicra}`} stroke="#7a0a12" strokeWidth={4} fill="none" strokeLinecap="round" />
          <path d={`M ${236 + dx} ${212} q -1 ${14 * pose.kanSicra} 1 ${26 * pose.kanSicra}`} stroke="#8a0c14" strokeWidth={3} fill="none" strokeLinecap="round" />
          <path d={`M ${252 + dx} 150 l 14 -6 M ${244 + dx} 140 l 10 -10`} stroke="#8a0c14" strokeWidth={2.5} strokeLinecap="round" />
        </g>
      ) : null}
      {kapali ? null : <HairFront look={look} dx={yaw * 10 + strong * 30} />}
      {kapali ? null : <KulakEk look={look} dx={dx} />}
      {kapali ? null : <SacEk look={look} dx={dx} />}
      {kapali ? null : <Sapka look={look} dx={dx} />}
      {pose.sacDagin ? (
        <g stroke={look.hair.color} strokeWidth={3.5} fill="none" strokeLinecap="round">
          <path d={`M ${150 + dx} 90 q -16 -14 -10 -30`} />
          <path d={`M ${232 + dx} 84 q 12 -18 28 -18`} stroke={look.hair.shade} />
          <path d={`M ${116 + dx * 0.4} 168 q -16 12 -12 32`} />
          <path d={`M ${286 + dx * 0.4} 164 q 14 10 12 30`} stroke={look.hair.shade} />
          <path d={`M ${196 + dx} 82 q -4 -16 6 -24`} />
        </g>
      ) : null}
      {look.gozlukStil === "yuvarlak" ? (
        // B18 (GENEL): yuvarlak ince tel çerçeve (pantos): ince metal, anahtar deliği köprü, kulağa uzanan saplar, camda hafif yansıma
        <g>
          {[160, 240].map((ex) => (
            <g key={ex}>
              <circle cx={ex + dx} cy={200} r={31} fill="#ffffff" opacity={0.06} />
              <path d={`M ${ex - 18 + dx} 182 q 10 -6 20 -4`} stroke="#ffffff" strokeWidth={3} opacity={0.35} fill="none" strokeLinecap="round" />
              <circle cx={ex + dx} cy={200} r={31} fill="none" stroke={look.glasses ?? "#9a8462"} strokeWidth={3.4} />
              <circle cx={ex + dx} cy={200} r={31} fill="none" stroke={OUT} strokeWidth={0.9} opacity={0.5} />
            </g>
          ))}
          <path d={`M ${191 + dx} 196 Q ${200 + dx} 186 ${209 + dx} 196 M ${129 + dx} 194 L ${108 - dx * 0.4} 190 M ${271 + dx} 194 L ${292 - dx * 0.4} 190`} stroke={look.glasses ?? "#9a8462"} strokeWidth={3} fill="none" strokeLinecap="round" />
        </g>
      ) : look.gozlukStil === "aviator" ? (() => {
        // vintage aviator: ince altın metal çerçeve, damla camlar (üstte mor-pembe, aşağı doğru açılan degrade), çift köprü, saplar
        const cer = look.gozlukCerceve ?? "#b8964a", cam = look.gozlukCam ?? "#7a5a9a";
        const gid = `avg${(pose.seed ?? 0)}`;
        const lens = (cx: number, sg: number) => `M ${cx - sg * 36} ${180} C ${cx - sg * 40} ${206} ${cx - sg * 30} ${230} ${cx - sg * 4} ${232} C ${cx + sg * 18} ${232} ${cx + sg * 30} ${216} ${cx + sg * 30} ${196} C ${cx + sg * 30} ${184} ${cx + sg * 24} ${177} ${cx + sg * 10} ${177} L ${cx - sg * 26} ${176} C ${cx - sg * 32} ${176} ${cx - sg * 36} ${177} ${cx - sg * 36} ${180} Z`;
        return (
          <g>
            <defs><linearGradient id={gid} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={cam} stopOpacity={0.88} /><stop offset="0.55" stopColor={cam} stopOpacity={0.55} /><stop offset="1" stopColor="#f0c8d8" stopOpacity={0.25} /></linearGradient></defs>
            {[[160, 1], [240, -1]].map(([cx, sg]) => <g key={cx}>
              <path d={lens(cx + dx, sg)} fill={`url(#${gid})`} stroke={cer} strokeWidth={3.2} />
              <path d={`M ${cx + dx - sg * 22} ${186} Q ${cx + dx - sg * 8} ${181} ${cx + dx + sg * 8} ${184}`} stroke="#ffffff" strokeWidth={3} opacity={0.55} fill="none" strokeLinecap="round" />
            </g>)}
            <path d={`M ${196 + dx} 183 Q ${200 + dx} 179 ${204 + dx} 183 M ${190 + dx} 176 L ${210 + dx} 176`} stroke={cer} strokeWidth={3} fill="none" />
            <path d={`M ${124 + dx} 182 L 110 186 M ${276 + dx} 182 L 290 186`} stroke={cer} strokeWidth={3} fill="none" />
            <path d={`M ${126 + dx} 179 L ${274 + dx} 179`} stroke={cer} strokeWidth={0} />
          </g>
        );
      })() : look.glasses ? (
        <g fill="none" stroke={look.glasses} strokeWidth={5}>
          <rect x={130 + dx} y={176} width={60} height={44} rx={14} />
          <rect x={210 + dx} y={176} width={60} height={44} rx={14} />
          <path d={`M ${190 + dx} 194 Q ${200 + dx} 186 ${210 + dx} 194 M ${130 + dx} 192 L 114 186 M ${270 + dx} 192 L 286 186`} />
        </g>
      ) : null}
      {look.gozlukBasta ? (
        <g transform={`translate(${dx * 0.6} 0)`}>
          {/* başın üstüne itilmiş okuma gözlüğü: camlar saçın üstünde, saplar saçın içine girer */}
          <path d="M 122 104 Q 140 88 160 84 M 278 104 Q 260 88 240 84" stroke={look.gozlukBasta} strokeWidth={4.5} fill="none" />
          {[150, 250].map((x) => <ellipse key={x} cx={x} cy={74} rx={30} ry={17} fill="#dfeaf2" fillOpacity={0.45} stroke={look.gozlukBasta} strokeWidth={5} />)}
          <path d="M 180 72 Q 200 64 220 72" stroke={look.gozlukBasta} strokeWidth={4.5} fill="none" />
          {[136, 236].map((x) => <path key={x} d={`M ${x} 70 l 14 -8`} stroke="#ffffff" strokeWidth={3} opacity={0.8} />)}
        </g>
      ) : null}
      {pose.gozBandi ? <GozBandi b={pose.gozBandi} dx={dx} /> : null}
      <KarMaske look={look} dx={dx} uid={uid} />
      <Kask look={look} dx={dx} uid={uid} yansima={pose.kaskYansima ?? 0} />
      <KoruyucuBas look={look} dx={dx} uid={uid} pose={pose} />
      <TekinsizBas look={look} dx={dx} uid={uid} pose={pose} frame={frame} />
      {pose.yagmur ? (
        <g opacity={Math.min(1, pose.yagmur)}>
          {/* yağmurda ıslanmış baş: tepede damlalar, şakaktan süzülen su, çeneden damlayan damla */}
          {[[150, 112], [232, 104], [186, 96], [262, 140], [128, 150], [204, 120]].map(([x, y], i) => (
            <path key={i} d={`M ${x + dx * 0.5} ${y} q -4 9 0 13 q 4 -4 0 -13 z`} fill="#d8ecff" stroke="#6fa8cf" strokeWidth={1.6} />
          ))}
          {[0, 1].map((i) => {
            const per = 38 + i * 11;
            const k = ((frame + i * 17) % per) / per;
            const x = i ? 284 + dx * 0.3 : 118 + dx * 0.3;
            return <path key={`s${i}`} d={`M ${x} ${170 + 70 * k} q -3 7 0 10 q 3 -3 0 -10 z`} fill="#d8ecff" stroke="#6fa8cf" strokeWidth={1.4} opacity={k < 0.9 ? 1 : 0} />;
          })}
          {(() => {
            const per = 27;
            const k = (frame % per) / per;
            const y = k < 0.55 ? 314 + 6 * (k / 0.55) : 320 + 220 * ((k - 0.55) / 0.45) ** 2;
            return <path d={`M ${200 + dx} ${y} q -4 9 0 13 q 4 -4 0 -13 z`} fill="#d8ecff" stroke="#6fa8cf" strokeWidth={1.6} />;
          })()}
        </g>
      ) : null}
      {pose.wet ? (
        <g fill="#bfe3ff" stroke="#6fa8cf" strokeWidth={1.5}>
          <path d="M 130 210 q -4 10 0 14 q 4 -4 0 -14 z" />
          <path d="M 274 190 q -4 10 0 14 q 4 -4 0 -14 z" />
          <path d="M 210 120 q -4 10 0 14 q 4 -4 0 -14 z" />
        </g>
      ) : null}
    </g>
  );

  const { dizK, diz2, yerK, groundShift, bodyT } = GH;
  const torsoScale = `translate(200 470) scale(${wx} ${1 + breathe}) translate(-200 -470)`;
  const runTilt = running ? 3.2 * Math.sin(runPh - 0.6) : 0;
  const yutY = 5 * yk;
  const sTilt = -8 * sLean;
  const kah = GH.kah;
  const omzY = GH.omzY;
  const okY = 10 * Math.max(0, Math.min(1, pose.omuzKalk ?? 0));   // omuz kalkışında baş daha az kalkar (boyun kısalır)
  const byn = pose.boyun && (Math.abs(pose.boyun.dx) + Math.abs(pose.boyun.dy) > 0.5 || Math.abs((pose.boyun.s ?? 1) - 1) > 0.01) ? pose.boyun : undefined;
  const headT = `${byn ? `translate(${byn.dx.toFixed(2)} ${byn.dy.toFixed(2)}) translate(200 300) scale(${(byn.s ?? 1).toFixed(4)}) translate(-200 -300) ` : ""}translate(${(titreR * 0.7).toFixed(2)} ${-(omzY - okY) * 1.35 - okY * 0.35 - breathe * 300 + sobbing + (running ? 5 * Math.abs(Math.cos(runPh - 0.5)) : 0) + yutY}) rotate(${(pose.tilt ?? 0) + sway * 0.6 + titreR * 0.9 + runTilt + sTilt + 4 * cekis - 4 * hikK - 3 * kah + (hcK > 0 ? -3 * hcSpaz + 1.6 * hcVer * Math.sin(frame * 0.7 + seed) : 0)} 200 300) translate(200 300) scale(${age.head * (look.basOlcek ?? 1)}) translate(-200 -300)`;

  // sırttan görünüşte kollar gövdenin ÖNÜNDE kalır: gövdeden önce çizilir, sırt örter (göğüste tutulan telefon/el sırtın üstünde görünmez)
  const kollar = () => (
        <g transform={bodyT}>
          <g transform={omzY ? `translate(0 ${-omzY})` : undefined}>
          {pose.kolGizle === "l" || pose.kolGizle === "ikisi" ? null : <Arm side="l" a={armL} />}
          {pose.kolGizle === "r" || pose.kolGizle === "ikisi" ? null : <Arm side="r" a={armR} />}
          {pose.prop === "telefon_yatay" ? (() => {
            // ileri kinematik: iki elin gövde uzayındaki yeri; telefon aralarına çizilir
            const fk = (side: "l" | "r", ar: FullArm): [number, number] => {
              const sx0 = side === "l" ? 200 - shoulderOff : 200 + shoulderOff;
              const dir = side === "l" ? 1 : -1;
              const ul = 140 * (ar.ul ?? 1), fl = 108 * (ar.fl ?? 1) + 12;
              const u = (ar.upper * dir * Math.PI) / 180, t2 = ((ar.upper + ar.fore) * dir * Math.PI) / 180;
              return [sx0 - ul * Math.sin(u) - fl * Math.sin(t2), 355 + ul * Math.cos(u) + fl * Math.cos(t2)];
            };
            return <TelefonYatay l={fk("l", armL)} r={fk("r", armR)} el={look.eldiven ?? skin} />;
          })() : null}
          </g>
        </g>
  );

  return (
    <svg
      viewBox="0 0 400 1000"
      width={size * 0.4}
      height={size}
      style={{ overflow: "visible", scale: flip ? "-1 1" : undefined, ...style }}
    >
      <g transform={`translate(0 ${groundShift + bob})`}>
        {pose.hideLegs || pose.golgesiz ? null : <ellipse cx={200} cy={(pose.body === "sit" ? 910 : 985) - groundShift + 345 * yerK} rx={130 * wx * (1 + 0.45 * yerK)} ry={16 + 8 * yerK} fill="#000" opacity={0.2} transform={`translate(0 ${-bob})`} />}
        {/* back hair (follows the head) */}
        <g transform={bodyT}>
          <g transform={headT}>
            {pose.hayalet && pose.hayalet.yuz > 0.01 && !kapali ? <SacYuz look={look} dx={yaw * 10} frame={frame} k={pose.hayalet.yuz} /> : null}
            {kapali ? null : <HairBack look={look} dx={yaw * 10} sway={sway * 2 + (pose.sacEk ?? 0) + (running ? 26 * Math.sin(runPh - 1.1) : 0)} dalga={pose.sacDalga ?? 0} faz={frame * 0.06 + (pose.sacEk ?? 0) * 0.04} />}
          </g>
        </g>
        {pose.sirt ? kollar() : null}
        <g transform={bodyT}>
          <SirtCanta look={look} />
          {pose.body === "sit" && !pose.hideLegs && !pose.golgesiz ? (
            // B20 (genel): oturma teması: kalçanın minderde bıraktığı yumuşak gölge + yanlarda minder çöküntüsü. Önden oturan
            // karakter bu ipucu olmadan koltuğun ÖNÜNDE ayakta gibi okunuyordu.
            <g>
              <ellipse cx={200} cy={612} rx={160} ry={24} fill="#000" opacity={0.14} />
              <ellipse cx={200} cy={606} rx={128} ry={20} fill="#000" opacity={0.26} />
              <path d="M 52 600 Q 120 590 150 612 M 348 600 Q 280 590 250 612" stroke="#000" strokeOpacity={0.22} strokeWidth={6} fill="none" strokeLinecap="round" />
            </g>
          ) : null}
          {pose.hideLegs || yerK > 0.001 ? null : <Legs />}
          <g transform={torsoScale}>
            <g transform={omzY ? `translate(0 ${-omzY * 0.6})` : undefined}>
            <Torso />
            <Gobek look={look} skin={skin} uid={uid} />
            {pose.sirt && !look.koruyucu ? <SirtGovde look={look} skin={skin} /> : null}
            {pose.yagmur ? (
              <g opacity={Math.min(1, pose.yagmur) * 0.85}>
                {/* ıslak omuzlar ve yaka: kumaş koyulaşır */}
                <path d="M 128 340 Q 200 320 272 340 Q 288 360 284 410 Q 240 396 200 420 Q 160 396 116 410 Q 112 360 128 340 Z" fill="#0c1420" opacity={0.32} />
                {[[150, 380], [238, 372], [206, 440], [170, 470], [252, 452]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={4} fill="#0c1420" opacity={0.35} />)}
              </g>
            ) : null}
            </g>
            {look.isimlik ? (
              <g>
                <rect x={210} y={396} width={66} height={20} rx={3} fill="#e8e6dc" stroke={OUT} strokeWidth={2.5} />
                <text x={243} y={411} textAnchor="middle" fontFamily="'Courier New', monospace" fontSize={10.5} fontWeight={700} fill="#111">{look.isimlik}</text>
              </g>
            ) : null}
            {look.yirtik ? (
              <g>
                <path d="M 150 420 L 158 408 L 166 414 L 172 400 L 176 418 L 188 412 L 184 440 L 192 452 L 180 466 L 164 470 L 156 452 Z" fill={look.skinShade} stroke={OUT} strokeWidth={2.5} strokeLinejoin="round" />
                <path d="M 160 430 Q 170 440 168 458" stroke={skin} strokeWidth={8} fill="none" opacity={0.8} />
                <path d="M 158 408 l -6 -8 M 176 418 l 4 -10 M 188 412 l 8 -4 M 156 452 l -8 4" stroke="#f4f0e6" strokeWidth={2} />
                <path d="M 226 500 L 236 494 L 244 500 L 252 488 L 258 506 L 262 522 L 250 520 L 246 540 L 236 546 L 228 528 Z" fill={look.skinShade} stroke={OUT} strokeWidth={2.5} strokeLinejoin="round" />
                <path d="M 236 494 l -4 -8 M 252 488 l 6 -6 M 246 540 l 4 8" stroke="#f4f0e6" strokeWidth={2} />
                <path d="M 140 560 Q 170 540 200 566 Q 230 590 262 570" stroke="#7a6a58" strokeWidth={14} fill="none" opacity={0.35} />
                <ellipse cx={238} cy={420} rx={20} ry={12} fill="#7a1c1c" opacity={0.55} />
                <ellipse cx={176} cy={520} rx={14} ry={22} fill="#6a5440" opacity={0.3} />
                {look.sargi ? <path d="M 136 450 Q 200 430 266 470 L 262 500 Q 200 462 138 482 Z" fill="#5f8a3a" stroke={OUT} strokeWidth={3} /> : null}
                {look.sargi ? <path d="M 150 462 Q 200 448 254 478" stroke="#c9a640" strokeWidth={3} fill="none" opacity={0.8} /> : null}
              </g>
            ) : null}
          </g>
          {yerK > 0.001 && !pose.hideLegs ? <YerBacak k={yerK} /> : null}
          {/* neck */}
          <path d={kilo > 0 ? "M 166 290 L 162 340 Q 200 354 238 340 L 234 290 Z" : "M 180 290 L 180 336 Q 200 346 220 336 L 220 290 Z"} fill={look.hair.style === "hijab" ? (out.type === "maksiEtek" ? out.top : look.hair.color) : look.karMaske ?? skin} stroke={OUT} strokeWidth={SW} />
          <path d="M 182 318 Q 200 330 218 318" fill="none" stroke={look.skinShade} strokeWidth={6} opacity={look.hair.style === "hijab" || look.karMaske ? 0 : 1} />
          {out.type === "maksiEtek" && look.hair.style === "hijab" ? <path d="M 184 318 Q 200 324 216 318 M 182 332 Q 200 338 218 332" stroke={out.topShade} strokeWidth={3} fill="none" strokeLinecap="round" /> : null}
          <OnBoyun look={look} />
          <KulaklikKablo look={look} />
          {(face.gergin ?? 0) > 0.05 ? <g opacity={Math.min(1, face.gergin ?? 0) * 0.55} fill="none" stroke={look.skinShade} strokeWidth={4} strokeLinecap="round">
            <path d="M 186 300 Q 184 318 176 338" /><path d="M 214 300 Q 216 318 224 338" /><path d="M 197 312 l -1 16 M 203 312 l 1 16" strokeWidth={2.2} opacity={0.6} />
          </g> : null}
          {yk > 0 ? <path d={`M 193 ${330 - 22 * yk} q 7 -7 14 0`} fill="none" stroke={look.skinShade} strokeWidth={5} strokeLinecap="round" opacity={0.9} /> : null}
          {byn ? <UzunBoyun b={byn} skin={look.karMaske ?? skin} shade={look.skinShade} /> : null}
          {pose.isirik && pose.isirik > 0.05 ? (
            <g opacity={Math.min(1, pose.isirik * 1.5)}>
              <ellipse cx={212} cy={312} rx={20} ry={16} fill="#6a2a3a" opacity={0.45} />
              {[0, 1, 2, 3, 4].map((i) => <ellipse key={`u${i}`} cx={202 + i * 5} cy={298 + i * 5} rx={3.6} ry={2.4} fill="#3a0a12" />)}
              {[0, 1, 2, 3, 4].map((i) => <ellipse key={`a${i}`} cx={196 + i * 5} cy={314 + i * 5} rx={3.6} ry={2.4} fill="#3a0a12" />)}
              <path d="M 186 300 q 6 14 2 30 M 214 300 q -4 16 4 32 M 200 296 q 2 10 -2 22" stroke="#2a2c3a" strokeWidth={2.6} fill="none" />
            </g>
          ) : null}
          {pose.hayalet && pose.hayalet.ten > 0.2 ? (
            <g stroke="#5a6c98" strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={Math.min(0.85, (pose.hayalet.ten - 0.2) * 1.3)}>
              <path d="M 186 292 q -4 14 2 26 q 4 8 -2 18 M 188 312 l -7 9" />
              <path d="M 214 294 q 5 12 -1 24 q -4 9 3 20 M 213 318 l 8 7" />
            </g>
          ) : null}
          {look.kolye ? (
            <g>
              <path d="M 168 334 Q 200 378 232 334" stroke={(pose.hayalet?.kolye ?? 0) > 0.5 ? "#3f5a44" : "#6a4a2a"} strokeWidth={3} fill="none" />
              {[0.15, 0.35, 0.5, 0.65, 0.85].map((k, i) => {
                const pul = pose.hayalet ? Math.min(1, Math.max(0, pose.hayalet.kolye * 1.6 - [0.1, 0.45, 0.25, 0.6, 0.35][i])) : 0;
                const bx = 168 + k * 64, by = 334 + Math.sin(Math.PI * k) * 40;
                return (
                  <g key={i}>
                    <ellipse cx={bx} cy={by} rx={7} ry={9} fill={pul > 0.5 ? "#5d7656" : look.kolye} stroke={OUT} strokeWidth={2} />
                    {pul > 0.05 && pul <= 0.5 ? <path d={`M ${bx - 5} ${by - 2} l 4 -3 l 3 4 l -2 5 z`} fill="#5d7656" /> : null}
                    {pul > 0.5 ? <><circle cx={bx - 2} cy={by - 2} r={1.8} fill="#2e3a2a" /><circle cx={bx + 2} cy={by + 3} r={1.4} fill="#7a5a32" /></> : null}
                  </g>
                );
              })}
            </g>
          ) : null}
        </g>
        <g transform={bodyT}>
          <g transform={headT}>
            <Head />
            {pose.sirt && !look.koruyucu ? <SirtBas look={look} skin={skin} /> : null}
            {takil > 0 ? (
              <path d={`M 252 124 C 284 ${100 - 30 * takil} ${268 - 6 * cekis} ${44 - 34 * takil - 10 * cekis} 238 ${34 - 30 * takil - 14 * cekis} C 234 ${54 - 20 * takil} 250 94 240 128 Z`} fill={look.hair.color} stroke={OUT} strokeWidth={4} strokeLinejoin="round" opacity={Math.min(1, takil * 1.5)} />
            ) : null}
            {look.kan ? (
              <g opacity={Math.min(1, look.kan)}>
                {/* alında yarık + kaş üstünde pıhtı */}
                <path d="M 154 128 Q 172 118 190 124 Q 176 134 156 138 Z" fill="#7a1010" stroke="#4a0808" strokeWidth={2} />
                <path d="M 150 134 Q 140 150 146 170 Q 152 178 156 166 Q 154 150 162 138 Z" fill="#9a1616" opacity={0.85} />
                <ellipse cx={170} cy={132} rx={26} ry={12} fill="#a01818" opacity={0.35} />
                {/* burundan ince sızıntı */}
                <path d="M 206 236 Q 210 248 206 258" stroke="#9a1616" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.8} />
                {/* toz ve sıyrıklar */}
                <path d="M 244 196 l 16 -6 M 246 206 l 14 -4" stroke="#9a3a2a" strokeWidth={3} opacity={0.6} />
                <ellipse cx={248} cy={176} rx={16} ry={10} fill="#7a5a4a" opacity={0.3} />
                <ellipse cx={142} cy={236} rx={12} ry={7} fill="#7a5a4a" opacity={0.28} />
              </g>
            ) : null}
            {look.sargi ? (
              <g>
                <path d="M 114 128 Q 200 96 286 128 L 286 156 Q 200 126 114 156 Z" fill="#5f8a3a" stroke={OUT} strokeWidth={4} strokeLinejoin="round" />
                {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${130 + i * 42} ${140 - (i === 1 || i === 2 ? 10 : 2)} q 20 -8 38 2`} stroke="#3e6428" strokeWidth={3} fill="none" />)}
                <path d="M 140 132 Q 200 110 262 132" stroke="#d9b850" strokeWidth={3} fill="none" opacity={0.7} />
              </g>
            ) : null}
          </g>
        </g>
        {onl !== undefined ? (
          <g transform={bodyT}>
            <g transform={torsoScale}>
              {(() => {
                const OR = "#e8701a", ORK = "#b8520e";
                const onlukSekil = (
                  <g>
                    <path d="M 166 396 L 234 396 L 238 470 L 268 486 L 262 722 Q 200 732 138 722 L 132 486 L 162 470 Z" fill={OR} stroke={OUT} strokeWidth={3.5} strokeLinejoin="round" />
                    <path d="M 170 402 L 230 402" stroke={ORK} strokeWidth={3} />
                    <rect x={170} y={560} width={60} height={46} rx={6} fill="none" stroke={ORK} strokeWidth={3} />
                    <text x={200} y={650} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={800} fontSize={16} fill="#fff4e6">CAN MARKET</text>
                  </g>
                );
                if (onl < 0.26) {
                  // elde katlı önlük (göğüs hizasında, iki elin arasında)
                  return (
                    <g>
                      <rect x={158} y={470} width={84} height={58} rx={6} fill={OR} stroke={OUT} strokeWidth={3.5} />
                      <path d="M 160 492 L 240 492 M 160 510 L 240 510" stroke={ORK} strokeWidth={3} />
                      <path d="M 186 470 q 14 -18 28 0" stroke="#3a2a1a" strokeWidth={3} fill="none" />
                    </g>
                  );
                }
                const ust = onl < 0.44 ? 470 + (78 - 470) * ((onl - 0.26) / 0.18) : onl < 0.56 ? 78 : onl < 0.72 ? 78 + (396 - 78) * (((onl - 0.56) / 0.16) ** 1.4) : 396;
                const giyili = onl >= 0.72;
                return (
                  <g>
                    {giyili ? <path d="M 170 398 L 184 334 M 230 398 L 216 334" stroke={OR} strokeWidth={8} strokeLinecap="round" /> : <path d={`M 168 ${ust + 2} Q 200 ${ust - 70} 232 ${ust + 2}`} stroke={OR} strokeWidth={8} fill="none" />}
                    <g transform={`translate(0 ${ust - 396})`}>{onlukSekil}</g>
                    {giyili ? (
                      <g opacity={Math.min(1, (onl - 0.72) / 0.1)}>
                        <path d={`M 134 488 Q 112 ${496 + 10 * (1 - onl)} 104 ${520}`} stroke={OR} strokeWidth={7} fill="none" strokeLinecap="round" />
                        <path d={`M 266 488 Q 288 ${496 + 10 * (1 - onl)} 296 ${520}`} stroke={OR} strokeWidth={7} fill="none" strokeLinecap="round" />
                        {onl >= 0.98 ? <g><rect x={214} y={420} width={36} height={16} rx={3} fill="#f4f4f0" stroke={OUT} strokeWidth={2} /><text x={232} y={432} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={800} fontSize={10} fill="#222">ECE</text></g> : null}
                      </g>
                    ) : null}
                  </g>
                );
              })()}
            </g>
          </g>
        ) : null}
        {pose.sirt ? null : kollar()}
        {(pose.omuzRakun ?? (look.omuzRakun ? 1 : 0)) > 0.5 && !pose.sirt ? (
          <g transform={bodyT}>
            {/* omuzdaki rakun: kolların üstünde çizilir (omuza oturur); altında temas gölgesi, kuyruğun kumaşa düşen gölgesi */}
            <ellipse cx={298} cy={358} rx={34} ry={9} fill="#000" opacity={0.28} filter="blur(3px)" />
            <path d="M 316 364 C 336 384 336 420 326 446" stroke="#000" strokeWidth={14} opacity={0.15} fill="none" filter="blur(4px)" strokeLinecap="round" />
            <path d="M 264 348 Q 296 342 326 356" stroke="#000" strokeWidth={6} opacity={0.12} fill="none" filter="blur(2px)" />
            <Rakun x={298} y={356} s={0.72} frame={frame} durus="omuz" bak={pose.rakunBak ?? -0.35} uid={`${uid}rk`} poz={{ orta: pose.rakunOrta, el: pose.rakunEl, facepalm: pose.rakunFace, kafa: pose.rakunKafa, agiz: pose.rakunAgiz, uzan: pose.rakunUzan, kucak: pose.rakunKucak ? pose.rakunKucak.split(",").filter(Boolean) : undefined }} />
          </g>
        ) : null}
        {pose.agizKapa ? (
          <g transform={bodyT}>
            <g transform={headT}>
              <AgizKapaEller look={look} k={pose.agizKapa} dx={dx} titre={(pose.elTitre ?? 0) * (Math.sin(frame * 1.9) * 0.6 + Math.sin(frame * 3.3) * 0.4)} tek={pose.agizKapaEl} />
            </g>
          </g>
        ) : null}
      </g>
    </svg>
  );
};
