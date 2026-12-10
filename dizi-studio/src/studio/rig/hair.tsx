import React from "react";
import { OUT } from "./face";
import type { Look } from "./types";

const SW = 4;

/** Hair behind the head/body. `dx` shifts with head yaw. */
/** B10,5: dalgalı uzun saç silüeti: kenarlar S kıvrımlı (faz ile akar), uçlar bukle bukle; dalga 0..1 genliği artırır */
const dalgaliYol = (dx: number, sway: number, dalga: number, faz: number) => {
  const A = 9 + 16 * dalga;
  const sol: [number, number][] = [], sag: [number, number][] = [];
  for (let y = 180; y <= 500; y += 20) {
    const u = (y - 180) / 320;
    const w = A * u * Math.sin(y * 0.045 + faz);
    sol.push([104 - 10 * u + w + sway * u, y]);
    sag.push([296 + 10 * u + A * u * Math.sin(y * 0.045 + faz + 1.7) + sway * u, y]);
  }
  const yum = (pts: [number, number][]) => pts.slice(1).map((pt, i) => { const a = pts[i]; return `Q ${a[0].toFixed(1)} ${a[1]} ${((a[0] + pt[0]) / 2).toFixed(1)} ${(a[1] + pt[1]) / 2}`; }).join(" ");
  const sL = sol[sol.length - 1], sR = sag[sag.length - 1];
  // uçlar: 4 bukle (yarım daireler), salınımla
  const bukle = [0, 1, 2, 3].map((i) => {
    const x0 = sL[0] + ((sR[0] - sL[0]) * (i + 1)) / 4, xm = sL[0] + ((sR[0] - sL[0]) * (i + 0.5)) / 4;
    return `Q ${xm.toFixed(1)} ${(sL[1] + 34 + 8 * Math.sin(faz + i)).toFixed(1)} ${x0.toFixed(1)} ${sL[1] + 4 * Math.sin(faz * 1.3 + i)}`;
  }).join(" ");
  return `M ${108 + dx} 170 L ${sol[0][0].toFixed(1)} ${sol[0][1]} ${yum(sol)} L ${sL[0].toFixed(1)} ${sL[1]} ${bukle} L ${sR[0].toFixed(1)} ${sR[1]} ${yum([...sag].reverse())} L ${292 + dx} 170 C 280 70 120 70 ${108 + dx} 170 Z`;
};
export const HairBack: React.FC<{ look: Look; dx: number; sway: number; dalga?: number; faz?: number }> = ({ look, dx, sway, dalga = 0, faz = 0 }) => {
  const { color, shade, style } = look.hair;
  const p = { fill: color, stroke: OUT, strokeWidth: SW, strokeLinejoin: "round" as const };
  switch (style) {
    case "longStraight":
      return (
        <g>
          <path d={`M ${106 + dx} 170 C 100 300 104 420 ${112 + sway} 540 L ${288 + sway} 540 C 296 420 300 300 ${294 + dx} 170 C 282 66 118 66 ${106 + dx} 170 Z`} {...p} />
          <path d={`M ${150 + sway} 530 L ${150} 380 M ${250 + sway} 530 L 250 380`} stroke={shade} strokeWidth={5} />
        </g>
      );
    case "longWavy":
      return (
        <g>
          <path d={dalgaliYol(dx, sway, dalga, faz)} {...p} />
          {/* iç dalga telleri (S kıvrımları) + parlak ışık şeridi */}
          {[[124, 0], [146, 1.1], [254, 2.2], [276, 3.1]].map(([x, ph], i) => {
            const A = 7 + 10 * dalga;
            const d = `M ${x + sway * 0.3} 300 C ${x + A * Math.sin(faz + ph)} 350 ${x - A * Math.sin(faz + ph + 1)} 400 ${x + sway * 0.8} 460`;
            return <path key={i} d={d} stroke={shade} strokeWidth={5} fill="none" strokeLinecap="round" />;
          })}
          {[[134, 0.4], [266, 2.6]].map(([x, ph], i) => <path key={`p${i}`} d={`M ${x} 250 C ${x + 8 * Math.sin(faz + ph)} 300 ${x - 8 * Math.sin(faz + ph)} 350 ${x + sway * 0.5} 400`} stroke="#ffffff" strokeWidth={4} opacity={0.18 + 0.12 * dalga} fill="none" strokeLinecap="round" />)}
        </g>
      );
    case "ponytail":
      return (
        <path
          d={`M ${270 + dx} 120 C ${330 + dx} 140 ${350 + sway} 250 ${330 + sway * 1.5} 420 C ${320 + sway} 450 ${300 + sway} 430 ${300 + sway} 400 C ${310 + sway} 300 ${300 + dx} 200 ${262 + dx} 150 Z`}
          {...p}
        />
      );
    case "bob":
      return <path d={`M ${100 + dx} 180 C 92 240 96 290 ${112 + sway * 0.3} 318 C 150 332 250 332 ${288 + sway * 0.3} 318 C 304 290 308 240 ${300 + dx} 180 C 290 70 110 70 ${100 + dx} 180 Z`} {...p} />;
    case "curly":
      return (
        <g>
          {[
            [110, 150, 50],
            [290, 150, 50],
            [100, 230, 46],
            [300, 230, 46],
            [112, 300, 40],
            [288, 300, 40],
            [150, 330, 34],
            [250, 330, 34],
          ].map(([x, y, r], i) => (
            <circle key={i} cx={x + dx} cy={y} r={r} {...p} />
          ))}
        </g>
      );
    case "braids":
      return (
        <g>
          {[0, 1].map((side) => {
            const x = side ? 292 : 108;
            return (
              <g key={side}>
                {[0, 1, 2, 3, 4].map((i) => (
                  <ellipse key={i} cx={x + dx + (side ? 6 : -6) + sway * (i / 5)} cy={250 + i * 40} rx={20 - i * 1.5} ry={24} {...p} />
                ))}
                <circle cx={x + dx + (side ? 6 : -6) + sway} cy={460} r={9} fill={look.outfit.accent ?? "#e05a6a"} stroke={OUT} strokeWidth={3} />
              </g>
            );
          })}
        </g>
      );
    case "perma":
      return (
        <g>
          {[[108, 204], [292, 204], [112, 236], [288, 236]].map(([x, y], i) => <circle key={i} cx={x + dx} cy={y} r={18} {...p} />)}
        </g>
      );
    case "perdeli": {
      // uzun katlı saç: uçlar yumuşak katlarla biter, aşağı doğru uç rengine (hair.uc) geçer
      const gid = `perde-${(color + (look.hair.uc ?? "")).replace(/[^a-zA-Z0-9]/g, "")}`;
      return (
        <g>
          <defs>
            <linearGradient id={gid} x1="0" y1="330" x2="0" y2="560" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor={color} />
              <stop offset="0.45" stopColor={color} />
              <stop offset="1" stopColor={look.hair.uc ?? shade} />
            </linearGradient>
          </defs>
          <path
            d={`M ${106 + dx} 170 C 96 300 100 420 ${108 + sway} 512 Q ${126 + sway} 556 ${150 + sway} 536 Q ${172 + sway} 574 ${200 + sway} 546 Q ${228 + sway} 574 ${250 + sway} 536 Q ${274 + sway} 556 ${292 + sway} 512 C 300 420 304 300 ${294 + dx} 170 C 282 64 118 64 ${106 + dx} 170 Z`}
            fill={`url(#${gid})`}
            stroke={OUT}
            strokeWidth={SW}
            strokeLinejoin="round"
          />
          <path d={`M ${138 + sway * 0.6} 400 q -6 60 ${8 + sway * 0.4} 120 M ${262 + sway * 0.6} 400 q 6 60 ${-8 + sway * 0.4} 120 M ${200 + sway * 0.8} 430 q -4 50 0 100`} stroke={shade} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.8} />
        </g>
      );
    }
    case "geriTarama":
      return <path d={`M ${110 + dx} 170 C 102 100 140 50 ${200 + dx} 46 C 262 42 300 100 ${290 + dx} 170 Z`} fill={color} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />;
    case "hijab":
      if (look.basortu)
        return (
          <path
            d={`M ${110 + dx} 186 C 106 104 150 72 200 72 C 250 72 294 104 ${290 + dx} 186 C 290 256 282 300 266 334 Q 200 352 134 334 C 118 300 110 256 ${110 + dx} 186 Z`}
            fill={color}
            stroke={OUT}
            strokeWidth={SW}
            strokeLinejoin="round"
          />
        );
      return (
        <path
          d={`M ${96 + dx} 190 C 90 90 140 52 200 52 C 260 52 310 90 ${304 + dx} 190 C 310 280 320 330 340 360 C 300 380 100 380 60 360 C 80 330 90 280 ${96 + dx} 190 Z`}
          fill={color}
          stroke={OUT}
          strokeWidth={SW}
          strokeLinejoin="round"
        />
      );
    default:
      return null;
  }
};

/** Hair in front of the face. */
export const HairFront: React.FC<{ look: Look; dx: number }> = ({ look, dx }) => {
  const { color, shade, style } = look.hair;
  const p = { fill: color, stroke: OUT, strokeWidth: SW, strokeLinejoin: "round" as const };
  const strand = (d: string, w = 5) => <path d={d} stroke={shade} strokeWidth={w} fill="none" strokeLinecap="round" />;
  switch (style) {
    case "longStraight":
      return (
        <g>
          <path d={`M ${112 + dx} 210 C 104 110 150 82 ${200 + dx} 84 C 250 82 296 110 ${288 + dx} 210 C 268 150 236 110 ${200 + dx} 104 C 164 110 132 150 ${112 + dx} 210 Z`} {...p} />
          {strand(`M ${200 + dx} 88 L ${200 + dx} 106`, 4)}
          {strand(`M 116 220 C 110 280 112 330 110 380`)}
          {strand(`M 284 220 C 290 280 288 330 290 380`)}
        </g>
      );
    case "longWavy":
      return (
        <g>
          <path d={`M ${112 + dx} 196 C 108 110 160 82 ${205 + dx} 84 C 258 84 296 120 ${290 + dx} 200 C 276 160 250 128 ${214 + dx} 118 C 196 150 150 170 ${112 + dx} 196 Z`} {...p} />
          {strand(`M ${230 + dx} 104 C 252 116 270 140 278 168`)}
          {strand(`M ${180 + dx} 106 C 160 120 140 140 126 168`)}
          {strand(`M 112 196 C 104 260 112 320 104 380`)}
          {strand(`M 290 200 C 298 260 290 320 298 380`)}
          {look.sacToka ? (
            // B10,5: sağ taraf kulağın arkasına alınmış (şakaktan kulak arkasına telller) + beyaz incili toka saçı orada tutar
            <g>
              {strand(`M ${238 + dx} 112 C 262 128 280 152 294 188`)}
              {strand(`M ${226 + dx} 120 C 252 140 268 164 286 196`)}
              <g transform={`translate(${268 + dx} 148) rotate(-52)`}>
                {/* minimal: ince, sade beyaz çıtçıt toka */}
                <rect x={-15} y={-3} width={30} height={6} rx={3} fill={look.sacToka} stroke={OUT} strokeWidth={2} />
                <path d="M -11 -1 L 11 -1" stroke="#ffffff" strokeWidth={1.5} opacity={0.9} />
              </g>
            </g>
          ) : null}
        </g>
      );
    case "ponytail":
      return (
        <g>
          <path d={`M ${112 + dx} 190 C 104 104 156 78 ${202 + dx} 80 C 254 80 298 108 ${290 + dx} 190 C 280 150 250 124 ${200 + dx} 118 C 160 120 128 146 ${112 + dx} 190 Z`} {...p} />
          {strand(`M ${150 + dx} 100 Q ${200 + dx} 90 ${260 + dx} 110`)}
          <rect x={262 + dx} y={112} width={22} height={18} rx={6} fill={look.outfit.accent ?? "#e05a6a"} stroke={OUT} strokeWidth={3} />
        </g>
      );
    case "bun":
      return (
        <g>
          <circle cx={200 + dx} cy={64} r={44} {...p} />
          {strand(`M ${172 + dx} 60 Q ${200 + dx} 40 ${228 + dx} 62`)}
          <path d={`M ${112 + dx} 196 C 104 106 156 80 ${202 + dx} 82 C 254 82 298 108 ${290 + dx} 196 C 280 150 250 120 ${200 + dx} 116 C 160 118 128 146 ${112 + dx} 196 Z`} {...p} />
        </g>
      );
    case "bob":
      return (
        <g>
          <path d={`M ${108 + dx} 214 C 100 110 160 84 ${204 + dx} 86 C 262 86 302 124 ${292 + dx} 214 C 270 150 236 132 ${200 + dx} 128 C 168 132 130 150 ${108 + dx} 214 Z`} {...p} />
          {strand(`M ${200 + dx} 100 C 180 112 168 124 160 140`)}
        </g>
      );
    case "curly":
      return (
        <g>
          {[
            [130, 110, 40],
            [175, 88, 42],
            [225, 88, 42],
            [270, 110, 40],
            [118, 160, 30],
            [282, 160, 30],
            [200, 108, 34],
          ].map(([x, y, r], i) => (
            <circle key={i} cx={x + dx} cy={y} r={r} {...p} />
          ))}
        </g>
      );
    case "braids":
      return (
        <g>
          <path d={`M ${112 + dx} 200 C 104 106 156 80 ${202 + dx} 82 C 254 82 298 108 ${290 + dx} 200 C 284 150 260 120 ${202 + dx} 116 C 150 120 120 150 ${112 + dx} 200 Z`} {...p} />
          {strand(`M ${202 + dx} 86 L ${202 + dx} 114`, 4)}
        </g>
      );
    case "perdeli": {
      // orta ayrım + perde kakül: iki yandan yüzü çerçeveleyen kavisli tutamlar; sağda iki yıldız toka
      const L = `M ${200 + dx} 86 C ${150 + dx} 86 ${108 + dx} 118 ${108 + dx} 204 C ${108 + dx} 262 112 300 116 352 C 124 300 126 236 ${140 + dx} 190 C ${152 + dx} 150 ${174 + dx} 118 ${200 + dx} 100 Z`;
      const R = `M ${200 + dx} 86 C ${250 + dx} 86 ${292 + dx} 118 ${292 + dx} 204 C ${292 + dx} 262 288 300 284 352 C 276 300 274 236 ${260 + dx} 190 C ${248 + dx} 150 ${226 + dx} 118 ${200 + dx} 100 Z`;
      const star = (x: number, y: number, c: string, r = 9) => (
        <path d={`M ${x} ${y - r} L ${x + r * 0.3} ${y - r * 0.3} L ${x + r} ${y} L ${x + r * 0.3} ${y + r * 0.3} L ${x} ${y + r} L ${x - r * 0.3} ${y + r * 0.3} L ${x - r} ${y} L ${x - r * 0.3} ${y - r * 0.3} Z`} fill={c} stroke={OUT} strokeWidth={2.5} strokeLinejoin="round" />
      );
      return (
        <g>
          <path d={L} {...p} />
          <path d={R} {...p} />
          {strand(`M ${186 + dx} 98 C ${160 + dx} 124 ${140 + dx} 160 ${128 + dx} 220`, 4)}
          {strand(`M ${214 + dx} 98 C ${240 + dx} 124 ${260 + dx} 160 ${272 + dx} 220`, 4)}
          <path d={`M 118 300 L 116 350 M 282 300 L 284 350`} stroke={look.hair.uc ?? shade} strokeWidth={7} strokeLinecap="round" />
          {look.kalpToka ? (
            [[260, 126, 12], [280, 154, 9]].map(([x, y, r], i) => (
              <path key={i} d={`M ${x + dx} ${y + r * 0.9} C ${x - r * 1.6 + dx} ${y - r * 0.2} ${x - r * 0.6 + dx} ${y - r * 1.4} ${x + dx} ${y - r * 0.5} C ${x + r * 0.6 + dx} ${y - r * 1.4} ${x + r * 1.6 + dx} ${y - r * 0.2} ${x + dx} ${y + r * 0.9} Z`} fill={look.kalpToka} stroke={OUT} strokeWidth={2.5} strokeLinejoin="round" />
            ))
          ) : (
            <>
              {star(262 + dx, 128, "#ffd84a")}
              {star(280 + dx, 152, "#ff9cc8", 7)}
            </>
          )}
        </g>
      );
    }
    case "yagli":
      // seyrek, yağlı, dağınık: tepe açılmış (kafa derisi parlıyor), alına yapışık üç tutam, yanlarda kabarık karışık tutamlar
      return (
        <g>
          <path d={`M ${108 + dx} 214 C 98 170 102 132 ${124 + dx} 112 Q ${110 + dx} 96 ${134 + dx} 96 L ${150 + dx} 128 C 132 146 120 176 ${116 + dx} 214 Z`} {...p} />
          <path d={`M ${292 + dx} 214 C 302 170 298 132 ${276 + dx} 112 Q ${292 + dx} 94 ${266 + dx} 96 L ${250 + dx} 128 C 268 146 280 176 ${284 + dx} 214 Z`} {...p} />
          <path d={`M ${104 + dx} 176 q -14 2 -14 -12 M ${296 + dx} 176 q 14 2 14 -12 M ${110 + dx} 140 q -12 -4 -8 -16`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" />
          {[[150, 96, 136, 150], [176, 88, 170, 158], [204, 86, 208, 150], [232, 90, 248, 146]].map(([x0, y0, x1, y1], i) => (
            <path key={i} d={`M ${x0 + dx} ${y0} Q ${(x0 + x1) / 2 + (i - 1.5) * 6 + dx} ${(y0 + y1) / 2 - 6} ${x1 + dx} ${y1}`} stroke={color} strokeWidth={7 - i % 2 * 2} fill="none" strokeLinecap="round" />
          ))}
          <path d={`M ${186 + dx} 92 Q ${196 + dx} 70 ${214 + dx} 64`} stroke={color} strokeWidth={5} fill="none" strokeLinecap="round" />
          {/* yağ parlaması */}
          <path d={`M ${176 + dx} 100 Q ${174 + dx} 122 ${172 + dx} 140 M ${206 + dx} 96 Q ${207 + dx} 116 ${208 + dx} 134`} stroke={shade} strokeWidth={2.5} fill="none" opacity={0.9} />
          <ellipse cx={192 + dx} cy={104} rx={18} ry={6} fill="#ffffff" opacity={0.35} />
        </g>
      );
    case "perma":
      // kısa, sıkı perma: başı saran küçük bukleler
      return (
        <g>
          {[[122, 150], [116, 186], [130, 118], [154, 96], [182, 86], [212, 84], [242, 92], [268, 112], [282, 146], [286, 184], [168, 110], [198, 102], [228, 106]].map(([x, y], i) => (
            <circle key={i} cx={x + dx} cy={y} r={i > 9 ? 16 : 20} {...p} />
          ))}
          {[[154, 96], [212, 84], [268, 112]].map(([x, y], i) => <path key={`s${i}`} d={`M ${x - 8 + dx} ${y} q 8 -8 16 0`} stroke={shade} strokeWidth={3} fill="none" />)}
        </g>
      );
    case "daginik":
      // yataktan kalkmış: yuvarlak, düzensiz tutamlar, tepede kalkık bir "anten" tutam, kulak üstünde taşan perçemler
      return (
        <g>
          <path
            d={`M ${112 + dx} 200 C 100 150 106 110 ${130 + dx} 98 Q ${112 + dx} 72 ${148 + dx} 80 Q ${156 + dx} 50 ${186 + dx} 70 Q ${206 + dx} 46 ${224 + dx} 70 Q ${254 + dx} 54 ${260 + dx} 86 Q ${294 + dx} 84 ${280 + dx} 114 C 298 136 296 172 ${290 + dx} 200 C 284 166 266 146 ${244 + dx} 138 Q ${232 + dx} 156 ${212 + dx} 146 Q ${190 + dx} 160 ${172 + dx} 142 Q ${150 + dx} 152 ${138 + dx} 150 C 124 162 116 180 ${112 + dx} 200 Z`}
            {...p}
          />
          <path d={`M ${108 + dx} 176 q -16 -6 -12 -22 q 10 4 16 6 M ${292 + dx} 176 q 16 -6 12 -22 q -10 4 -16 6`} {...p} strokeWidth={3} />
          <path d={`M ${204 + dx} 58 Q ${196 + dx} 26 ${222 + dx} 18 Q ${212 + dx} 36 ${214 + dx} 60`} {...p} strokeWidth={3.5} />
          {strand(`M ${160 + dx} 96 Q ${190 + dx} 88 ${214 + dx} 100`, 4)}
          {strand(`M ${232 + dx} 92 Q ${250 + dx} 100 ${262 + dx} 116`, 3.5)}
        </g>
      );
    case "shortMale":
      return (
        <g>
          <path d={`M ${112 + dx} 196 C 100 120 140 80 ${200 + dx} 80 C 262 80 302 118 ${290 + dx} 196 C 284 160 270 140 ${250 + dx} 132 C 230 146 190 150 ${150 + dx} 138 C 130 150 118 170 ${112 + dx} 196 Z`} {...p} />
          {strand(`M ${170 + dx} 96 C 190 104 220 104 ${240 + dx} 98`, 4)}
        </g>
      );
    case "spiky":
      return (
        <path
          d={`M ${112 + dx} 190 L ${104 + dx} 120 L ${140 + dx} 130 L ${142 + dx} 70 L ${180 + dx} 100 L ${200 + dx} 50 L ${222 + dx} 100 L ${262 + dx} 66 L ${262 + dx} 126 L ${300 + dx} 116 L ${290 + dx} 190 C 270 150 240 140 ${200 + dx} 140 C 160 140 130 150 ${112 + dx} 190 Z`}
          {...p}
        />
      );
    case "kabarik": {
      // yanlar kısa (kafaya yapışık ince tabaka), tepede yukarı-geriye kabarık hacim, uçlar sağa kıvrılır; telli doku
      const hl = "#6a5040";
      return (
        <g>
          <path d={`M ${111 + dx} 200 C 106 170 108 146 ${120 + dx} 128 L ${130 + dx} 140 C 122 156 118 176 ${119 + dx} 200 Z`} fill={shade} stroke={OUT} strokeWidth={2.5} />
          <path d={`M ${289 + dx} 200 C 294 170 292 146 ${280 + dx} 128 L ${270 + dx} 140 C 278 156 282 176 ${281 + dx} 200 Z`} fill={shade} stroke={OUT} strokeWidth={2.5} />
          <path d={`M ${118 + dx} 144 C 108 100 130 66 ${172 + dx} 54 L ${182 + dx} 44 L ${192 + dx} 52 C 206 44 224 40 ${242 + dx} 44 L ${254 + dx} 38 L ${258 + dx} 50 C 280 58 296 80 ${294 + dx} 104 C 296 122 294 138 ${290 + dx} 150 C 286 128 268 116 ${246 + dx} 116 C 222 116 198 109 ${172 + dx} 113 C 150 117 130 126 ${118 + dx} 144 Z`} {...p} />
          {/* ön uçlar: sağa-yukarı kıvrılan tutamlar */}
          <path d={`M ${236 + dx} 60 C 254 50 274 52 ${290 + dx} 66 C 278 62 266 64 ${258 + dx} 70 Z`} fill={color} stroke={OUT} strokeWidth={2.5} strokeLinejoin="round" />
          <path d={`M ${182 + dx} 60 C 198 48 222 46 ${240 + dx} 52 C 224 54 210 58 ${200 + dx} 66 Z`} fill={color} stroke={OUT} strokeWidth={2.5} strokeLinejoin="round" />
          {strand(`M ${136 + dx} 132 C 140 100 164 74 ${206 + dx} 62`, 3.5)}
          {strand(`M ${160 + dx} 118 C 170 92 196 74 ${236 + dx} 66`, 3.5)}
          {strand(`M ${190 + dx} 112 C 204 90 228 76 ${264 + dx} 74`, 3.5)}
          {strand(`M ${222 + dx} 114 C 238 96 260 86 ${284 + dx} 90`, 3)}
          {strand(`M ${254 + dx} 117 C 268 106 282 104 ${292 + dx} 116`, 3)}
          <path d={`M ${150 + dx} 92 C 172 70 206 58 ${246 + dx} 56`} stroke={hl} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.55} />
          <path d={`M ${176 + dx} 98 C 196 80 222 72 ${256 + dx} 70`} stroke={hl} strokeWidth={2.5} fill="none" strokeLinecap="round" opacity={0.4} />
        </g>
      );
    }
    case "ortaAyrik":
    case "ortaAyrik2": {
      const h2 = style === "ortaAyrik2";
      // ortadan ayrık perde: tepede hacim, ayrım x=200; her perde ayrımdan dışa-aşağı akar, alnı çerçeveler, uç elmacıkta dışa kıvrılır
      const hl = "#5a4a44";
      const per = (m: number) => {
        const X = (x: number) => 200 + m * (x - 200) + dx;
        if (h2) return `M ${X(203)} 56 C ${X(228)} 28 ${X(284)} 42 ${X(298)} 96 C ${X(306)} 130 ${X(302)} 172 ${X(292)} 204 C ${X(298)} 212 ${X(306)} 214 ${X(310)} 208 C ${X(306)} 224 ${X(290)} 228 ${X(278)} 216 C ${X(274)} 196 ${X(262)} 172 ${X(246)} 156 C ${X(228)} 140 ${X(216)} 128 ${X(210)} 108 C ${X(206)} 94 ${X(204)} 78 ${X(203)} 56 Z`;
        return `M ${X(202)} 74 C ${X(232)} 60 ${X(278)} 66 ${X(294)} 104 C ${X(302)} 132 ${X(300)} 172 ${X(294)} 214 C ${X(290)} 224 ${X(280)} 226 ${X(276)} 214 C ${X(280)} 196 ${X(272)} 176 ${X(254)} 162 C ${X(236)} 150 ${X(218)} 134 ${X(210)} 114 C ${X(206)} 104 ${X(203)} 92 ${X(202)} 74 Z`;
      };
      return (
        <g>
          {/* tepe hacmi (perdelerin arkası) */}
          <path d={h2 ? `M ${112 + dx} 160 C 100 90 140 44 ${200 + dx} 40 C 260 44 300 90 ${288 + dx} 160 C 272 124 240 106 ${200 + dx} 102 C 160 106 128 124 ${112 + dx} 160 Z` : `M ${114 + dx} 150 C 104 96 142 60 ${200 + dx} 58 C 258 60 296 96 ${286 + dx} 150 C 270 120 240 104 ${200 + dx} 100 C 160 104 130 120 ${114 + dx} 150 Z`} fill={shade} stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
          <path d={per(1)} {...p} />
          <path d={per(-1)} {...p} />
          {/* perde içi tel akışı */}
          {strand(`M ${206 + dx} 80 C ${236 + dx} 78 ${268 + dx} 96 ${282 + dx} 140`, 3.2)}
          {strand(`M ${210 + dx} 92 C ${238 + dx} 104 ${266 + dx} 130 ${284 + dx} 196`, 3)}
          {strand(`M ${194 + dx} 80 C ${164 + dx} 78 ${132 + dx} 96 ${118 + dx} 140`, 3.2)}
          {strand(`M ${190 + dx} 92 C ${162 + dx} 104 ${134 + dx} 130 ${116 + dx} 196`, 3)}
          {/* ayrımdan alna düşen gevşek teller */}
          <path d={`M ${203 + dx} 96 C ${210 + dx} 118 ${214 + dx} 136 ${210 + dx} 152`} stroke={color} strokeWidth={4} fill="none" strokeLinecap="round" />
          <path d={`M ${203 + dx} 96 C ${210 + dx} 118 ${214 + dx} 136 ${210 + dx} 152`} stroke={OUT} strokeWidth={1.4} fill="none" strokeLinecap="round" opacity={0.7} />
          <path d={`M ${197 + dx} 98 C ${190 + dx} 116 ${186 + dx} 130 ${189 + dx} 144`} stroke={color} strokeWidth={3} fill="none" strokeLinecap="round" />
          <path d={`M ${197 + dx} 98 C ${190 + dx} 116 ${186 + dx} 130 ${189 + dx} 144`} stroke={OUT} strokeWidth={1.2} fill="none" strokeLinecap="round" opacity={0.6} />
          {h2 ? <path d={`M ${200 + dx} 42 C ${196 + dx} 50 ${197 + dx} 60 ${202 + dx} 68`} stroke={OUT} strokeWidth={2} fill="none" opacity={0.7} /> : null}
          {/* parlaklık */}
          <path d={`M ${214 + dx} 72 C ${244 + dx} 66 ${270 + dx} 80 ${282 + dx} 102`} stroke={hl} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.6} />
          <path d={`M ${186 + dx} 72 C ${156 + dx} 66 ${130 + dx} 80 ${118 + dx} 102`} stroke={hl} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.6} />
        </g>
      );
    }
    case "islakPercem": {
      const f = (x: number) => (x + dx).toFixed(1);
      // kütle: saç çizgisi yüksek (alın açık); perçemler ayrı ayrı ince sivri ıslak tutamlar, aralarından alın görünür
      const d = `M ${f(112)} 202 Q ${f(100)} 196 ${f(84)} 188 Q ${f(98)} 180 ${f(104)} 170 Q ${f(96)} 164 ${f(80)} 156 Q ${f(98)} 148 ${f(104)} 136 C ${f(100)} 82 ${f(148)} 58 ${f(200)} 56 C ${f(252)} 58 ${f(300)} 82 ${f(296)} 136 Q ${f(302)} 148 ${f(320)} 156 Q ${f(304)} 164 ${f(296)} 170 Q ${f(302)} 180 ${f(316)} 188 Q ${f(300)} 196 ${f(288)} 202 Q ${f(282)} 160 ${f(262)} 128 C ${f(240)} 104 ${f(216)} 98 ${f(200)} 100 C ${f(184)} 98 ${f(160)} 104 ${f(138)} 128 Q ${f(118)} 160 ${f(112)} 202 Z`;
      // ayrı perçemler: [kök x, kök y, uç x, uç y, kalınlık]
      const tel: [number, number, number, number, number][] = [
        [252, 118, 266, 176, 11], [236, 106, 246, 184, 9], [218, 100, 222, 162, 8], [206, 100, 212, 190, 7],
        [192, 100, 186, 170, 7], [176, 102, 170, 192, 9], [160, 110, 150, 178, 10], [146, 120, 132, 168, 10],
      ];
      const isl = "#8c96b4";
      return (
        <g>
          <path d={d} {...p} />
          {tel.map(([kx, ky, ux, uy, w], i) => {
            const mx = (kx + ux) / 2 + (ux > kx ? 3 : -3), my = (ky + uy) / 2;
            const sol = `M ${f(kx - w)} ${ky - 16} Q ${f(mx - w * 0.6)} ${my} ${f(ux)} ${uy}`, sag = `Q ${f(mx + w * 0.6)} ${my - 4} ${f(kx + w)} ${ky - 16}`;
            return (
              <g key={i}>
                <path d={`${sol} ${sag} Z`} fill={color} />
                <path d={`${sol} ${sag}`} fill="none" stroke={OUT} strokeWidth={2.6} strokeLinejoin="round" />
              </g>
            );
          })}
          {/* tutam çizgileri */}
          {[[150, 70, 112, 150], [250, 70, 288, 150], [176, 66, 150, 120], [224, 66, 250, 120], [200, 62, 200, 96]].map(([x1, y1, x2, y2], i) => (
            <path key={`c${i}`} d={`M ${f(x1)} ${y1} Q ${f((x1 + x2) / 2 + (x2 > x1 ? 8 : -8))} ${(y1 + y2) / 2} ${f(x2)} ${y2}`} stroke={shade} strokeWidth={2.6} fill="none" strokeLinecap="round" />
          ))}
          {[[104, 150], [296, 150], [110, 184], [290, 184]].map(([x, y], i) => (
            <path key={`y${i}`} d={`M ${f(x + (x < 200 ? 14 : -14))} ${y - 30} Q ${f(x + (x < 200 ? 6 : -6))} ${y - 10} ${f(x + (x < 200 ? -12 : 12))} ${y + 2}`} stroke={shade} strokeWidth={2.4} fill="none" strokeLinecap="round" />
          ))}
          {/* ıslak parlaklık */}
          {[[230, 64, 256, 112], [176, 66, 150, 112], [240, 116, 246, 170], [178, 110, 172, 176]].map(([x1, y1, x2, y2], i) => (
            <path key={`p${i}`} d={`M ${f(x1)} ${y1} Q ${f((x1 + x2) / 2 + (i % 2 ? -4 : 4))} ${(y1 + y2) / 2} ${f(x2)} ${y2}`} stroke={isl} strokeWidth={i < 2 ? 3.5 : 1.8} fill="none" strokeLinecap="round" opacity={0.55} />
          ))}
        </g>
      );
    }
    case "daginikPerma": {
      // dış silüet: elips üstünde dışa taşan bukleler; iç kenar: alına düşen bukle perçemler (ortada küçük ayrım)
      const cx = 200 + dx, cy = 134, rx = 110, ry = 104;
      const nB = 13;
      const a0 = (200 * Math.PI) / 180, a1 = (-20 * Math.PI) / 180;
      const pt = (a: number, k = 1): [number, number] => [cx + Math.cos(a) * rx * k, cy - Math.sin(a) * ry * k * (Math.sin(a) > 0 ? 1 : 0.9)];
      let d = "";
      for (let i = 0; i <= nB; i++) {
        const a = a0 + ((a1 - a0) * i) / nB;
        const [x, y] = pt(a);
        if (i === 0) { d += `M ${x.toFixed(1)} ${(y + 70).toFixed(1)} L ${x.toFixed(1)} ${y.toFixed(1)}`; continue; }
        const am = a0 + ((a1 - a0) * (i - 0.5)) / nB;
        const [qx, qy] = pt(am, 1.13 + 0.04 * Math.sin(i * 2.3));
        d += ` Q ${qx.toFixed(1)} ${qy.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
      }
      const [ex, ey] = pt(a1);
      d += ` L ${ex.toFixed(1)} ${(ey + 70).toFixed(1)}`;
      // iç kenar (sağdan sola): yan tutamın yuvarlak ucu, sonra alına düşen U biçimli bukle perçemler (ortada küçük ayrım), sol yan tutam
      const D: [number, number][] = [[270, 150], [248, 132], [226, 124], [202, 108], [178, 124], [156, 132], [134, 150]];
      const alt = [170, 160, 154, 154, 160, 170];
      const f = (x: number) => (x + dx).toFixed(1);
      d += ` C ${f(ex - 7)} 246 ${f(ex - 21)} 242 ${f(ex - 23)} 226 Q ${f(ex - 19)} 188 ${f(D[0][0])} ${D[0][1]}`;
      for (let i = 0; i < D.length - 1; i++) {
        const [xa] = D[i], [xb, yb] = D[i + 1];
        d += ` C ${f(xa - 1)} ${alt[i] + 4} ${f(xb + 1)} ${alt[i] + 4} ${f(xb)} ${yb}`;
      }
      const sx = 2 * 200 - ex;
      d += ` Q ${f(sx + 19)} 188 ${f(sx + 23)} 226 C ${f(sx + 21)} 242 ${f(sx + 7)} 246 ${f(sx)} ${(pt(a0)[1] + 70).toFixed(1)} Z`;
      // bukle dokusu: dağınık C kıvrımları
      const kivrim: [number, number, number][] = [[150, 72, 1], [184, 58, -1], [222, 56, 1], [256, 70, -1], [284, 100, 1], [118, 100, -1], [134, 132, 1], [170, 100, -1], [206, 86, 1], [242, 98, -1], [270, 130, 1], [292, 160, -1], [110, 160, 1], [196, 118, -1], [232, 128, 1], [158, 124, -1]];
      return (
        <g>
          <path d={d} {...p} />
          {kivrim.map(([x, y, m], i) => (
            <path key={i} d={`M ${x - 9 * m + dx} ${y + 4} C ${x - 10 * m + dx} ${y - 8} ${x + 8 * m + dx} ${y - 10} ${x + 9 * m + dx} ${y} C ${x + 10 * m + dx} ${y + 8} ${x + dx} ${y + 10} ${x - 2 * m + dx} ${y + 4}`} stroke={shade} strokeWidth={3} fill="none" strokeLinecap="round" />
          ))}
          {[[176, 64], [236, 62], [128, 112], [276, 108]].map(([x, y], i) => <path key={`p${i}`} d={`M ${x - 12 + dx} ${y + 4} Q ${x + dx} ${y - 8} ${x + 12 + dx} ${y + 2}`} stroke="#6e5e58" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.45} />)}
        </g>
      );
    }
    case "kabarikAyrik": {
      const hl = "#6e5e58";
      const kanat = (m: number) => {
        const X = (x: number) => 200 + m * (x - 200) + dx;
        return `M ${X(203)} 100 C ${X(201)} 80 ${X(202)} 54 ${X(206)} 32 C ${X(236)} 14 ${X(286)} 30 ${X(304)} 82 C ${X(314)} 116 ${X(310)} 158 ${X(304)} 192 C ${X(300)} 210 ${X(294)} 222 ${X(284)} 226 C ${X(276)} 228 ${X(270)} 222 ${X(272)} 214 C ${X(276)} 196 ${X(270)} 168 ${X(256)} 148 C ${X(242)} 128 ${X(222)} 112 ${X(203)} 100 Z`;
      };
      return (
        <g>
          {/* arka kütle (kafatası üstü, kanatların altında) */}
          <path d={`M ${110 + dx} 196 C 96 120 120 46 ${200 + dx} 34 C 280 46 304 120 ${290 + dx} 196 C 280 150 246 116 ${200 + dx} 104 C 154 116 120 150 ${110 + dx} 196 Z`} fill={shade} stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
          <path d={kanat(1)} {...p} />
          <path d={kanat(-1)} {...p} />
          {/* ayrım çizgisi */}
          <path d={`M ${204 + dx} 34 C ${201 + dx} 58 ${201 + dx} 80 ${203 + dx} 100`} stroke={OUT} strokeWidth={2.4} fill="none" strokeLinecap="round" />
          {/* tel akışı: ayrımdan yukarı, yana ve aşağı */}
          {[1, -1].map((m) => {
            const X = (x: number) => 200 + m * (x - 200) + dx;
            return (
              <g key={m}>
                {strand(`M ${X(210)} 56 C ${X(244)} 34 ${X(290)} 56 ${X(298)} 120`, 3.2)}
                {strand(`M ${X(212)} 80 C ${X(250)} 64 ${X(290)} 100 ${X(294)} 176`, 3)}
                {strand(`M ${X(214)} 100 C ${X(244)} 112 ${X(270)} 140 ${X(282)} 206`, 2.6)}
                <path d={`M ${X(224)} 40 C ${X(258)} 30 ${X(288)} 56 ${X(296)} 98`} stroke={hl} strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.42} />
                <path d={`M ${X(236)} 60 C ${X(262)} 58 ${X(282)} 80 ${X(288)} 110`} stroke={hl} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.3} />
              </g>
            );
          })}
          {/* ayrımdan alna düşen iki ince tel */}
          <path d={`M ${204 + dx} 98 C ${212 + dx} 116 ${214 + dx} 134 ${208 + dx} 150`} stroke={color} strokeWidth={3.4} fill="none" strokeLinecap="round" />
          <path d={`M ${204 + dx} 98 C ${212 + dx} 116 ${214 + dx} 134 ${208 + dx} 150`} stroke={OUT} strokeWidth={1.2} fill="none" strokeLinecap="round" opacity={0.6} />
          <path d={`M ${199 + dx} 100 C ${193 + dx} 114 ${190 + dx} 126 ${193 + dx} 138`} stroke={color} strokeWidth={2.6} fill="none" strokeLinecap="round" />
          <path d={`M ${199 + dx} 100 C ${193 + dx} 114 ${190 + dx} 126 ${193 + dx} 138`} stroke={OUT} strokeWidth={1} fill="none" strokeLinecap="round" opacity={0.6} />
        </g>
      );
    }
    case "slick":
      return (
        <g>
          <path d={`M ${114 + dx} 186 C 104 104 152 74 ${206 + dx} 74 C 266 74 300 110 ${288 + dx} 186 C 284 140 266 116 ${236 + dx} 110 C 200 104 160 112 ${130 + dx} 140 C 122 156 116 170 ${114 + dx} 186 Z`} {...p} />
          {strand(`M ${150 + dx} 100 Q ${210 + dx} 80 ${270 + dx} 120`, 4)}
          {strand(`M ${160 + dx} 118 Q ${215 + dx} 98 ${276 + dx} 140`, 3)}
        </g>
      );
    case "buzz":
      return <path d={`M ${116 + dx} 170 C 112 104 152 84 ${200 + dx} 84 C 250 84 290 104 ${284 + dx} 170 C 270 130 240 118 ${200 + dx} 118 C 160 118 130 130 ${116 + dx} 170 Z`} fill={color} opacity={0.85} stroke={OUT} strokeWidth={3} />;
    case "balding":
      return (
        <g>
          <path d={`M ${112 + dx} 200 C 108 160 112 140 ${124 + dx} 128 L ${140 + dx} 170 C 128 180 118 190 ${112 + dx} 200 Z`} {...p} />
          <path d={`M ${288 + dx} 200 C 292 160 288 140 ${276 + dx} 128 L ${260 + dx} 170 C 272 180 282 190 ${288 + dx} 200 Z`} {...p} />
          <path d={`M ${170 + dx} 112 Q ${190 + dx} 104 ${210 + dx} 110`} stroke="#fff" strokeOpacity={0.5} strokeWidth={6} fill="none" strokeLinecap="round" />
        </g>
      );
    case "bald":
      return <path d={`M ${165 + dx} 112 Q ${190 + dx} 100 ${215 + dx} 108`} stroke="#fff" strokeOpacity={0.5} strokeWidth={7} fill="none" strokeLinecap="round" />;
    case "geriTarama": {
      // B18: yüksek alın, derin açık şakaklar (M çizgi) + ortada öne düşen küçük perçem ucu; tepe hacimli, geriye-yukarı taranmış,
      // hafif sağa yatık; yanlar kısa, kulağa doğru tene soluyor (fade)
      const fade = `fade-${color.replace(/[^a-zA-Z0-9]/g, "")}`;
      // saç çizgisi yüksek: şakak köşeleri çok geride (y~84), ortadaki tutam y~100; alın kafatası kubbesine kadar ten
      const kutle = `M ${110 + dx} 168 C 100 112 132 50 ${198 + dx} 40 C 262 34 304 96 ${290 + dx} 168 Q ${286 + dx} 140 ${277 + dx} 120 Q ${268 + dx} 98 ${258 + dx} 86 Q ${246 + dx} 82 ${234 + dx} 90 Q ${220 + dx} 98 ${208 + dx} 100 Q ${200 + dx} 103 ${192 + dx} 100 Q ${180 + dx} 98 ${166 + dx} 90 Q ${154 + dx} 82 ${142 + dx} 86 Q ${132 + dx} 98 ${123 + dx} 120 Q ${114 + dx} 140 ${110 + dx} 168 Z`;
      return (
        <g>
          <defs>
            <linearGradient id={fade} x1="0" y1="140" x2="0" y2="206" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor={color} stopOpacity={0.95} />
              <stop offset="1" stopColor={color} stopOpacity={0.3} />
            </linearGradient>
          </defs>
          {/* yüksek alın: yüz hattının üstünü kafatası kubbesine kadar ten ile tamamlar (açık şakaklar ten görünsün) */}
          <path d={`M ${112 + dx} 132 C 110 86 150 58 ${200 + dx} 56 C 250 58 290 86 ${288 + dx} 132 Z`} fill={look.skin} />
          <path d={`M ${112 + dx} 132 C 110 86 150 58 ${200 + dx} 56 C 250 58 290 86 ${288 + dx} 132`} fill="none" stroke={OUT} strokeWidth={SW} />
          {/* şakak çukurlarında hafif gölge (alın kemiğinin yanları) */}
          <path d={`M ${136 + dx} 96 Q ${130 + dx} 112 ${128 + dx} 130 M ${264 + dx} 96 Q ${270 + dx} 112 ${272 + dx} 130`} stroke={look.skinShade} strokeWidth={6} opacity={0.35} fill="none" strokeLinecap="round" />
          {/* kısa yanlar (fade): yüz hattının içinde, kulağın önünde tene söner */}
          <path d={`M ${108 + dx} 150 Q ${114 + dx} 136 ${122 + dx} 132 Q ${120 + dx} 170 ${124 + dx} 208 L ${110 + dx} 210 Q ${104 + dx} 180 ${108 + dx} 150 Z`} fill={`url(#${fade})`} />
          <path d={`M ${292 + dx} 150 Q ${286 + dx} 136 ${278 + dx} 132 Q ${280 + dx} 170 ${276 + dx} 208 L ${290 + dx} 210 Q ${296 + dx} 180 ${292 + dx} 150 Z`} fill={`url(#${fade})`} />
          <path {...p} d={kutle} />
          {/* tepe: saç çizgisinden geriye-yukarı taranmış tutamlar (hafif sağa yatık); ortadaki tutam kalkık */}
          {strand(`M ${150 + dx} 88 Q ${154 + dx} 66 ${180 + dx} 50`, 3)}
          {strand(`M ${176 + dx} 94 Q ${184 + dx} 68 ${214 + dx} 48`, 3.2)}
          {strand(`M ${200 + dx} 100 Q ${206 + dx} 72 ${240 + dx} 52`, 3.2)}
          {strand(`M ${226 + dx} 94 Q ${240 + dx} 74 ${268 + dx} 66`, 3)}
          {strand(`M ${252 + dx} 88 Q ${268 + dx} 84 ${282 + dx} 100`, 2.6)}
          {strand(`M ${132 + dx} 104 Q ${134 + dx} 80 ${156 + dx} 60`, 2.6)}
          <path d={`M ${166 + dx} 76 Q ${190 + dx} 56 ${228 + dx} 46 M ${212 + dx} 84 Q ${234 + dx} 64 ${262 + dx} 62`} stroke="#8a6a52" strokeWidth={3} opacity={0.35} fill="none" strokeLinecap="round" />
          {/* saç çizgisi yumuşak: ön kenarda ince tel uçları */}
          <g stroke={color} strokeWidth={1.6} strokeLinecap="round" opacity={0.8}>
            {[[148, 87, -1], [158, 86, 0], [172, 93, 0], [184, 98, 0], [196, 102, 0], [206, 102, 0], [218, 97, 0], [230, 92, 0], [242, 86, 0], [254, 87, 1], [128, 112, -1], [272, 112, 1]].map(([x, y, k], i) => (
              <path key={i} d={`M ${x + dx} ${y} l ${k * 2 + (i % 2 ? 1 : -1)} 4`} />
            ))}
          </g>
        </g>
      );
    }
    case "hijab":
      if (look.basortu?.stil === "ipek") {
        const b = look.basortu;
        const desen = b.desen ?? ["#3a6ab8", "#d84a4a", "#e8b840", "#1e2a4a"];
        const kenar = b.kenar ?? "#f2b8b0";
        // çene altı açık at nalı: yanlar omuza dökülür, boyun (dik yaka) görünür; boyun önünde kenar çizgisi yok
        const dis = `M ${124 + dx * 0.6} 372 C 118 320 110 262 ${110 + dx} 186 C 110 114 140 74 ${200 + dx} 74 C 260 74 290 114 ${290 + dx} 186 C 290 262 282 320 ${276 + dx * 0.6} 372 L 238 378 L ${240 + dx} 318 C 266 290 282 240 ${280 + dx} 176 C 276 128 246 100 ${200 + dx} 100 C 154 100 124 128 ${120 + dx} 176 C 118 240 134 290 ${160 + dx} 318 L 162 378 Z`;
        const cid = `ipek-${Math.round(dx * 10)}`;
        return (
          <g>
            <defs><clipPath id={cid}><path d={dis} /></clipPath></defs>
            <path d={dis} fill={color} stroke={OUT} strokeWidth={3.5} strokeLinejoin="round" />
            {/* ipek desen: halkalar, çizgiler, yaprak lekeleri (çerçeve içinde kırpılı) */}
            <g clipPath={`url(#${cid})`}>
              {new Array(44).fill(0).map((_, i) => {
                // motifler çerçeve şeridi boyunca dizilir (yüz kırpıldığı için ortaya konmaz)
                const r1 = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
                const a = (i / 44) * Math.PI * 2 + r1 * 0.1;
                const k = i % 2 ? 1.04 : 0.95;
                const x = 200 + dx + Math.cos(a) * 86 * k, y = 207 + Math.sin(a) * 122 * k, c = desen[i % desen.length];
                return i % 3 === 0 ? <circle key={i} cx={x} cy={y} r={5} fill="none" stroke={c} strokeWidth={2.6} />
                  : i % 3 === 1 ? <path key={i} d={`M ${x - 7} ${y} q 7 -6 14 0`} stroke={c} strokeWidth={3} fill="none" strokeLinecap="round" />
                  : <ellipse key={i} cx={x} cy={y} rx={6} ry={3.4} fill={c} transform={`rotate(${r1 * 180} ${x} ${y})`} />;
              })}
              <path d={dis} fill="none" stroke={kenar} strokeWidth={9} />
            </g>
            <path d={dis} fill="none" stroke={OUT} strokeWidth={3.5} strokeLinejoin="round" />
            <path d={`M ${120 + dx} 132 Q ${150 + dx} 96 ${190 + dx} 86`} stroke={shade} strokeWidth={2.5} fill="none" strokeLinecap="round" opacity={0.6} />
            {/* boyunda küçük pembe fular düğümü (kenar renginde): iki fiyonk kulağı + kısa uçlar */}
            <g transform={`translate(${226 + dx * 0.5} 352)`} fill={kenar} stroke={OUT} strokeWidth={2.4} strokeLinejoin="round">
              <path d="M 0 0 L -14 22 L -4 24 Z" />
              <path d="M 0 0 L 12 26 L 18 18 Z" />
              <path d="M 0 0 C -10 -10 -20 -4 -16 4 C -12 10 -4 6 0 0 Z" />
              <path d="M 0 0 C 10 -10 20 -4 16 4 C 12 10 4 6 0 0 Z" />
              <circle r={4.5} />
            </g>
          </g>
        );
      }
      if (look.basortu?.stil === "spor") {
        const b = look.basortu;
        const bant = b.bant ?? shade;
        // kuyruk: başın sol yanından (ekranın solu) omzun üstünden göğse sarkan kırışık kumaş
        const kuyruk = `M ${156 + dx} 318 C ${150 + dx} 344 156 372 164 398 C 172 436 174 480 170 540 Q 182 552 194 544 Q 196 490 192 440 C 188 400 184 366 ${182 + dx * 0.6} 334 Z`;
        return (
          <g>
            {/* sıkı spor bağlama: yüze oturan ince çerçeve */}
            <path
              d={`M ${200 + dx} 74 C 140 74 110 114 ${110 + dx} 186 C 110 256 128 300 ${156 + dx} 326 C 182 342 218 342 ${244 + dx} 326 C 272 300 290 256 ${290 + dx} 186 C 290 114 260 74 ${200 + dx} 74 Z M ${200 + dx} 100 C 154 100 124 128 ${120 + dx} 176 C 118 248 148 302 ${200 + dx} 312 C 252 302 282 248 ${280 + dx} 176 C 276 128 246 100 ${200 + dx} 100 Z`}
              fill={color}
              fillRule="evenodd"
              stroke={OUT}
              strokeWidth={3.5}
            />
            {/* kafanın tepesindeki katlar */}
            <path d={`M ${120 + dx} 132 Q ${150 + dx} 96 ${190 + dx} 86`} stroke={shade} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.7} />
            {/* alın bandı: ince bant, yüz çerçevesinin iç kenarında */}
            <path
              d={`M ${121 + dx} 158 C ${128 + dx} 116 ${164 + dx} 98 ${200 + dx} 98 C ${236 + dx} 98 ${272 + dx} 116 ${279 + dx} 158 L ${276 + dx} 164 C ${266 + dx} 128 ${234 + dx} 108 ${200 + dx} 108 C ${166 + dx} 108 ${134 + dx} 128 ${124 + dx} 164 Z`}
              fill={bant}
              stroke={OUT}
              strokeWidth={2.2}
              strokeLinejoin="round"
            />
            {/* küçük yonca logo */}
            <g transform={`translate(${234 + dx} 104) scale(0.6)`} fill={b.logo ?? "#f4f0ee"}>
              <circle cx={-3} cy={-2} r={3} /><circle cx={3} cy={-2} r={3} /><circle cx={0} cy={-6} r={3} /><path d="M 0 0 L 0 6" stroke={b.logo ?? "#f4f0ee"} strokeWidth={1.6} />
            </g>
            {/* çene altı sargı kıvrımı */}
            <path d={`M ${158 + dx} 326 Q ${200 + dx} 352 ${242 + dx} 326`} stroke={shade} strokeWidth={4} fill="none" opacity={0.8} />
            {/* kuyruk + kırışık doku */}
            <path d={kuyruk} fill={color} stroke={OUT} strokeWidth={3.5} strokeLinejoin="round" />
            <g stroke={shade} strokeWidth={1.8} fill="none" strokeLinecap="round" opacity={0.75}>
              {new Array(12).fill(0).map((_, i) => {
                const y = 340 + i * 17;
                const t = (y - 340) / 200;
                const x0 = 160 + 12 * Math.min(1, t * 1.6);
                return <path key={i} d={`M ${x0} ${y} q 3 -4 5 0 q 3 4 5 0 q 3 -4 5 0`} />;
              })}
              <path d="M 170 344 C 170 400 182 450 182 540" strokeWidth={2.5} opacity={0.5} />
            </g>
            {/* büyük çiçek toka (kuyrukta, köprücük hizası) */}
            {b.cicek ? (
              <g transform="translate(180 404) scale(0.7)">
                {new Array(6).fill(0).map((_, i) => {
                  const a = (i / 6) * Math.PI * 2 + 0.3;
                  return <ellipse key={i} cx={Math.cos(a) * 15} cy={Math.sin(a) * 15} rx={13} ry={10} transform={`rotate(${(a * 180) / Math.PI} ${Math.cos(a) * 15} ${Math.sin(a) * 15})`} fill={b.cicek} stroke={OUT} strokeWidth={2.2} />;
                })}
                {new Array(6).fill(0).map((_, i) => {
                  const a = (i / 6) * Math.PI * 2 + 0.3;
                  return <path key={`d${i}`} d={`M ${Math.cos(a) * 8} ${Math.sin(a) * 8} L ${Math.cos(a) * 20} ${Math.sin(a) * 20}`} stroke="#d8d2cc" strokeWidth={1.6} />;
                })}
                <circle r={7} fill="#f2e2b0" stroke={OUT} strokeWidth={2} />
                <circle r={2.4} cx={-2} cy={-2} fill="#fffaf0" />
              </g>
            ) : null}
          </g>
        );
      }
      return (
        <g>
          {/* frame around the face */}
          <path
            d={`M ${200 + dx} 60 C 130 60 96 110 ${100 + dx} 190 C 102 260 120 300 ${150 + dx} 330 C 180 350 220 350 ${250 + dx} 330 C 280 300 298 260 ${300 + dx} 190 C 304 110 270 60 ${200 + dx} 60 Z M ${200 + dx} 100 C 150 100 124 130 ${124 + dx} 180 C 124 250 150 300 ${200 + dx} 306 C 250 300 276 250 ${276 + dx} 180 C 276 130 250 100 ${200 + dx} 100 Z`}
            fill={color}
            fillRule="evenodd"
            stroke={OUT}
            strokeWidth={SW}
          />
          <path d={`M ${150 + dx} 330 Q ${200 + dx} 370 ${250 + dx} 330`} stroke={shade} strokeWidth={6} fill="none" />
          <path d={`M ${130 + dx} 120 Q ${200 + dx} 86 ${270 + dx} 120`} stroke={shade} strokeWidth={5} fill="none" />
          {look.oya ? (
            <g>
              {/* yazma deseni: küçük çiçekler */}
              {[[118, 150], [112, 220], [126, 285], [282, 150], [288, 220], [274, 285], [160, 76], [240, 76], [200, 68]].map(([x, y], i) => (
                <g key={i}>
                  <circle cx={x + dx} cy={y} r={4} fill={look.oya} opacity={0.75} />
                  <circle cx={x + dx} cy={y} r={2} fill="#fff8e0" />
                </g>
              ))}
              {/* yüz çevresinde oya: alın hizasında boncuk dizisi */}
              {new Array(13).fill(0).map((_, i) => {
                const a = Math.PI * (1.08 + i * 0.065);
                return <circle key={`o${i}`} cx={200 + dx + Math.cos(a) * 80} cy={186 + Math.sin(a) * 92} r={3} fill={look.oya} stroke={OUT} strokeWidth={1} />;
              })}
            </g>
          ) : null}
        </g>
      );
    default:
      return null;
  }
};
