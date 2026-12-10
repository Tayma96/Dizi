/* Kuyudan çıkan kız: AŞIRI YAKIN YÜZ (doruk planı). Genel, parametreli 2D modül (B17 P2'de doğdu).
 * Kadrajı ıslak, tel tel saç perdesi doldurur; perde ortadan dikey bir yarık gibi aralanır, yarıktan solgun mavimsi ten
 * şeridi ve TEK kocaman göz görünür (beyazı kanlı damarlı, irisi küçük, kapak yavaşça açılır, kırpmaz). Yüzün geri kalanı saçın altında.
 * Saç: düz siyah leke değil; tel demetleri, ıslak parlaklık bantları, arkadaki ışıktan kenar ışığı, uçlardan damlayan su.
 * Parametreler (hepsi 0..1, aksi yazılmadıkça):
 *   t sn (canlılık: salınım, damlalar, iris titremesi), ac yarık açıklığı, kapak göz kapağı (0 kapalı, 1 sonuna kadar açık),
 *   atil kameraya atılış (yüz büyür, bulanıklaşır), isik ortam ışığı (floresan titremesi buraya bağlanır), egik baş yatışı (°),
 *   yak yavaş itme ölçeği (1 = normal; göz merkezli), bak [x,y] iris kayması (-1..1), arka arka plan rengi (bulanık raf lekeleri), cx/cy göz merkezi (px, 1080x1920 kadraj).
 * Not: göz kadrajın okunur merkezinde, genişliği ~%27; yarık lens biçimli (üstte/altta kapanır). */
import React from "react";
import { random } from "remotion";

export type KuyuYakinProps = {
  t: number; ac: number; kapak: number; atil?: number; isik?: number; egik?: number; yak?: number;
  bak?: [number, number]; cx?: number; cy?: number; ad?: string;
};

const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const TEN = "#aab7be", TEN_G = "#7d8c95", TEN_K = "#55636c";
const SAC = ["#06070a", "#0b0d11", "#10131a", "#161a22", "#1d222b"];

export const KuyuYuzYakin: React.FC<KuyuYakinProps> = ({ t, ac, kapak, atil = 0, isik = 1, egik = 0, yak = 1, bak = [0, 0], cx = 540, cy = 820, ad = "kyy" }) => {
  const R = (i: number, k: string) => random(`${ad}-${k}-${i}`);
  // yarık: lens biçimi, gözün biraz üstünde başlar, burun hizasında kapanır
  const Y0 = cy - 400, Y1 = cy + 440;
  const W = cl(ac) * 205;
  const yarik = (y: number) => (y <= Y0 || y >= Y1 ? 0 : W * Math.pow(Math.sin((Math.PI * (y - Y0)) / (Y1 - Y0)), 0.8));
  const it = (dx: number, y: number) => {
    const g = yarik(y);
    const s = dx >= 0 ? 1 : -1;
    return cx + s * (Math.abs(dx) + g * Math.exp(-Math.abs(dx) / 210));
  };
  const sal = Math.sin(t * 0.83) * 3.5, salY = Math.sin(t * 0.61 + 1) * 2.2;
  const sA = yak * (1 + 2.7 * atil * atil);
  const tepeY = cy - 690;
  // saç teli: tepeden (ayrık çizgisi) kafatası yayından aşağı sarkar; yarık civarında itilir
  const tel = (x0: number, uc: number, dal: number) => {
    const dx0 = x0 - cx;
    const pts: [number, number][] = [];
    for (let k = 0; k <= 14; k++) {
      const y = tepeY + 30 + (k / 14) * (uc - tepeY - 30);
      // kafatası: tepede merkeze toplanır, y≈cy-330'da asıl genişliğe açılır
      const u = cl((y - tepeY) / 380);
      const kaf = 0.12 + 0.88 * Math.sin((u * Math.PI) / 2);
      const dalga = Math.sin(y * 0.006 + dal) * 7 * cl((y - cy + 300) / 500);
      pts.push([it(dx0 * kaf, y) + dalga, y]);
    }
    let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let k = 1; k < pts.length - 1; k++) {
      const mx = (pts[k][0] + pts[k + 1][0]) / 2, my = (pts[k][1] + pts[k + 1][1]) / 2;
      d += ` Q${pts[k][0].toFixed(1)},${pts[k][1].toFixed(1)} ${mx.toFixed(1)},${my.toFixed(1)}`;
    }
    const s = pts[pts.length - 1];
    return { d: d + ` L${s[0].toFixed(1)},${s[1].toFixed(1)}`, uc: s };
  };
  // saç kütlesi (yarık delikli): dış hat + lens delik (evenodd)
  const dis: string[] = [];
  for (let k = 0; k <= 24; k++) {
    const a = Math.PI + (k / 24) * Math.PI;
    dis.push(`${(cx + Math.cos(a) * 640).toFixed(1)},${(tepeY + 360 + Math.sin(a) * 360).toFixed(1)}`);
  }
  const govdeYol = `M${cx - 640},2100 L${dis.join(" L")} L${cx + 640},2100 Z`;
  const delik: string[] = [];
  for (let k = 0; k <= 30; k++) { const y = Y0 + (k / 30) * (Y1 - Y0); delik.push(`${(cx + yarik(y) * 0.93).toFixed(1)},${y.toFixed(1)}`); }
  for (let k = 30; k >= 0; k--) { const y = Y0 + (k / 30) * (Y1 - Y0); delik.push(`${(cx - yarik(y) * 0.93).toFixed(1)},${y.toFixed(1)}`); }
  const sacKutle = W > 1 ? `${govdeYol} M${delik.join(" L")} Z` : govdeYol;
  // teller
  const N = 74;
  const teller = Array.from({ length: N }, (_, i) => {
    const x0 = cx - 700 + (i / (N - 1)) * 1400 + (R(i, "x") - 0.5) * 14;
    const uc = 1500 + R(i, "u") * 520;
    return { ...tel(x0, uc, R(i, "d") * 6), w: 9 + R(i, "w") * 16, c: SAC[Math.floor(R(i, "c") * SAC.length)], p: R(i, "p") };
  });
  // göz geometrisi
  const ew = 150, ust = -12 + 108 * cl(kapak), alt = 50 + 6 * cl(kapak);
  const goz = `M${-ew},6 Q${-ew * 0.35},${-ust * 1.08} ${ew * 0.12},${-ust} Q${ew * 0.7},${-ust * 0.8} ${ew},${-4} Q${ew * 0.45},${alt} ${-ew * 0.1},${alt * 0.92} Q${-ew * 0.7},${alt * 0.7} ${-ew},6 Z`;
  const ix = bak[0] * 30 + Math.sin(t * 7.3) * 0.9, iy = bak[1] * 14 + 4 + Math.cos(t * 6.1) * 0.7;
  const damarlar = Array.from({ length: 18 }, (_, i) => {
    const sol = i % 2 === 0, a0 = (R(i, "va") - 0.5) * 1.1;
    const x0 = sol ? -ew + 6 : ew - 6, y0 = (R(i, "vy") - 0.5) * 40;
    const L = 50 + R(i, "vl") * 70, x1 = x0 + (sol ? 1 : -1) * L * Math.cos(a0), y1 = y0 + L * Math.sin(a0);
    const xm = (x0 + x1) / 2 + (R(i, "vm") - 0.5) * 22, ym = (y0 + y1) / 2 + (R(i, "vn") - 0.5) * 18;
    const dal = R(i, "vb") > 0.45 ? `M${xm.toFixed(1)},${ym.toFixed(1)} q${((sol ? 1 : -1) * 18).toFixed(1)},${((R(i, "vc") - 0.5) * 30).toFixed(1)} ${((sol ? 1 : -1) * 30).toFixed(1)},${((R(i, "vd") - 0.5) * 34).toFixed(1)}` : "";
    return { d: `M${x0.toFixed(1)},${y0.toFixed(1)} Q${xm.toFixed(1)},${ym.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`, dal, w: 1.4 + R(i, "vw") * 2.2 };
  });
  // damlalar: tel uçlarından (birkaç tel), oluşur-düşer döngüsü
  const damla = teller.filter((_, i) => i % 9 === 4).map((tl, k) => {
    const per = 1.6 + R(k, "dp") * 1.4, ph = ((t + R(k, "do") * per) % per) / per;
    const olus = cl(ph / 0.72), dus = ph > 0.72 ? (ph - 0.72) / 0.28 : 0;
    return { x: tl.uc[0], y: tl.uc[1] + 6 + dus * dus * 420, r: 3 + 4 * olus, a: dus > 0.9 ? 0 : 0.85 };
  });
  const kenar = 0.55 * isik;
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <radialGradient id={`${ad}-arka`} cx="0.5" cy="0.05" r="0.75">
          <stop offset="0" stopColor="#c9d6da" stopOpacity={0.55 * isik} />
          <stop offset="0.5" stopColor="#3a4550" stopOpacity={0.9} />
          <stop offset="1" stopColor="#0b0e13" />
        </radialGradient>
        <radialGradient id={`${ad}-ten`} cx="0.5" cy="0.42" r="0.6">
          <stop offset="0" stopColor={TEN} /><stop offset="0.55" stopColor={TEN_G} /><stop offset="1" stopColor={TEN_K} />
        </radialGradient>
        <radialGradient id={`${ad}-cukur`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.45" stopColor="#3a4651" stopOpacity={0.85} /><stop offset="1" stopColor="#3a4651" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${ad}-sk`} cx="0.5" cy="0.45" r="0.6">
          <stop offset="0" stopColor="#e3dfd2" /><stop offset="0.7" stopColor="#cbbfae" /><stop offset="1" stopColor="#a48f84" />
        </radialGradient>
        <radialGradient id={`${ad}-iris`} cx="0.45" cy="0.4" r="0.6">
          <stop offset="0" stopColor="#6b7176" /><stop offset="0.6" stopColor="#3b4045" /><stop offset="1" stopColor="#1c1f22" />
        </radialGradient>
        <clipPath id={`${ad}-goz`}><path d={goz} /></clipPath>
        <filter id={`${ad}-bul`} x="-0.2" y="-0.2" width="1.4" height="1.4"><feGaussianBlur stdDeviation="22" /></filter>
        <filter id={`${ad}-kn`} x="-0.1" y="-0.1" width="1.2" height="1.2"><feGaussianBlur stdDeviation="4" /></filter>
        {atil > 0.02 ? <filter id={`${ad}-at`} x="-0.2" y="-0.2" width="1.4" height="1.4"><feGaussianBlur stdDeviation={(9 * atil).toFixed(1)} /></filter> : null}
      </defs>
      {/* arka plan: sığ alan derinliği, bulanık raf ve floresan */}
      <rect x={0} y={0} width={1080} height={1920} fill={`url(#${ad}-arka)`} />
      <g filter={`url(#${ad}-bul)`} opacity={0.45 * (0.4 + 0.6 * isik)}>
        {[["#8a3b3b", 40, 300], ["#34508a", 860, 260], ["#3d7a50", 930, 520], ["#a08a3a", 20, 620], ["#5a4a7a", 120, 900]].map(([c, x, y], i) =>
          <rect key={i} x={x as number} y={y as number} width={150} height={110} fill={c as string} />)}
        <rect x={300} y={-40} width={480} height={50} fill="#eef6f6" opacity={isik} />
      </g>
      <g transform={`translate(${cx} ${cy}) scale(${sA.toFixed(3)}) translate(${-cx} ${-cy}) rotate(${(egik + Math.sin(t * 0.5) * 0.6).toFixed(2)} ${cx} ${cy}) translate(${sal.toFixed(1)} ${salY.toFixed(1)})`}
        filter={atil > 0.02 ? `url(#${ad}-at)` : undefined}>
        {/* omuzlar (gecelik), saçın altında */}
        <path d={`M${cx - 700},1960 Q${cx - 560},1560 ${cx},1520 Q${cx + 560},1560 ${cx + 700},1960 Z`} fill="#b9b8b0" />
        {/* yüz (yalnız yarıktan görünür) */}
        <ellipse cx={cx + 20} cy={cy + 60} rx={360} ry={500} fill={`url(#${ad}-ten)`} />
        {/* kaş kemiği gölgesi, göz çukuru, burun kenarı */}
        <ellipse cx={cx} cy={cy - 6} rx={ew * 1.55} ry={ew * 0.95} fill={`url(#${ad}-cukur)`} />
        <path d={`M${cx - 260},${cy - 150} Q${cx},${cy - 210} ${cx + 260},${cy - 140}`} stroke="#4c5962" strokeWidth={34} fill="none" opacity={0.35} />
        <path d={`M${cx + 88},${cy + 150} Q${cx + 70},${cy + 300} ${cx + 110},${cy + 400}`} stroke="#5d6b74" strokeWidth={18} fill="none" opacity={0.4} strokeLinecap="round" />
        <path d={`M${cx - 120},${cy + 92} Q${cx},${cy + 130} ${cx + 130},${cy + 86}`} stroke="#4a5560" strokeWidth={22} fill="none" opacity={0.45} strokeLinecap="round" />
        {/* GÖZ */}
        <g transform={`translate(${cx} ${cy})`}>
          <path d={goz} fill={`url(#${ad}-sk)`} />
          <g clipPath={`url(#${ad}-goz)`}>
            {damarlar.map((v, i) => <g key={i} stroke="#9a2626" fill="none" strokeLinecap="round" opacity={0.75}>
              <path d={v.d} strokeWidth={v.w} />{v.dal ? <path d={v.dal} strokeWidth={v.w * 0.6} /> : null}</g>)}
            <ellipse cx={-ew * 0.85} cy={10} rx={34} ry={26} fill="#b0605c" opacity={0.5} />
            <circle cx={ix} cy={iy} r={37} fill={`url(#${ad}-iris)`} />
            <circle cx={ix} cy={iy} r={37} fill="none" stroke="#0d0f11" strokeWidth={4.5} />
            <circle cx={ix} cy={iy} r={11} fill="#040405" />
            <ellipse cx={ix - 13} cy={iy - 15} rx={7} ry={5} fill="#fff" opacity={0.85} />
            <ellipse cx={ix + 30} cy={iy + 22} rx={22} ry={4} fill="#fff" opacity={0.12} />
            {/* üst kapağın gözün üstüne düşen gölgesi */}
            <path d={goz} fill="none" stroke="#2c3238" strokeWidth={26} opacity={0.35} transform="translate(0 -10)" />
          </g>
          {/* kapak hatları: üstte kalın koyu çizgi + seyrek ıslak kirpik, altta kırmızımsı iç kenar + su çizgisi */}
          <path d={`M${-ew},6 Q${-ew * 0.35},${-ust * 1.08} ${ew * 0.12},${-ust} Q${ew * 0.7},${-ust * 0.8} ${ew},${-4}`} stroke="#15181b" strokeWidth={7} fill="none" strokeLinecap="round" />
          <path d={`M${-ew * 0.9},${-ust * 0.4 - 26} Q${-ew * 0.3},${-ust * 1.08 - 34} ${ew * 0.2},${-ust - 30} Q${ew * 0.7},${-ust * 0.8 - 22} ${ew * 0.95},${-18}`} stroke="#5c6a73" strokeWidth={5} fill="none" opacity={0.7} />
          {[-0.8, -0.55, -0.3, -0.05, 0.2, 0.45, 0.7].map((u, i) => {
            const x = u * ew, y = -ust * (1 - Math.pow(Math.abs(u - 0.12) / 1.1, 2)) - 2;
            return <path key={i} d={`M${x.toFixed(1)},${y.toFixed(1)} q${(4 + u * 8).toFixed(1)},-12 ${(10 + u * 10).toFixed(1)},-19`} stroke="#0e1012" strokeWidth={3.2} fill="none" strokeLinecap="round" />;
          })}
          <path d={`M${ew},-4 Q${ew * 0.45},${alt} ${-ew * 0.1},${alt * 0.92} Q${-ew * 0.7},${alt * 0.7} ${-ew},6`} stroke="#7e4a4c" strokeWidth={6} fill="none" />
          <path d={`M${ew * 0.85},${2} Q${ew * 0.4},${alt - 6} ${-ew * 0.1},${alt * 0.92 - 5}`} stroke="#eef4f6" strokeWidth={1.6} fill="none" opacity={0.55} />
          <path d={`M${-ew * 0.95},${alt * 0.9} Q${0},${alt + 60} ${ew * 0.9},${alt * 0.6}`} stroke="#3c4750" strokeWidth={30} fill="none" opacity={0.42} strokeLinecap="round" />
        </g>
        {/* saç kütlesi (yarık delikli) ve tel tel saç */}
        <path d={sacKutle} fill={SAC[0]} fillRule="evenodd" />
        {teller.map((tl, i) => <path key={`t${i}`} d={tl.d} stroke={tl.c} strokeWidth={tl.w} fill="none" strokeLinecap="round" />)}
        {/* ıslak parlaklık: kafatası yayında bant + rastgele tel boyu parıltılar (arkadaki ışık) */}
        {teller.map((tl, i) => i % 2 === 0 ? <path key={`p${i}`} d={tl.d} stroke="#9fb4c4" strokeWidth={1.6 + tl.p * 1.6} fill="none"
          strokeDasharray={`${(60 + tl.p * 90).toFixed(0)} ${(260 + tl.p * 300).toFixed(0)}`} strokeDashoffset={(-tl.p * 400).toFixed(0)} opacity={(0.1 + 0.22 * tl.p) * (0.35 + 0.65 * isik)} /> : null)}
        {/* yarığın kenarındaki teller: yüzün üstünden geçen ince ıslak teller */}
        {[[-0.8, -1, 2.6], [0.78, 1, 3.4]].map(([u, yon, w], i) => {
          const x = cx + u * W * 0.85;
          return <path key={`y${i}`} d={`M${(x + yon * 10).toFixed(1)},${Y0 + 60} C${(x - yon * 26).toFixed(1)},${cy - 180} ${(x + yon * 22).toFixed(1)},${cy + 140} ${(x - yon * 8).toFixed(1)},${Y1 - 50}`} stroke="#0c0e12" strokeWidth={w} fill="none" strokeLinecap="round" opacity={W > 40 ? 0.85 : 0} />;
        })}
        {/* kenar ışığı: başın üst hattı */}
        <path d={`M${dis.slice(3, 22).join(" L")}`} stroke="#d6e6ee" strokeWidth={10} fill="none" opacity={kenar} filter={`url(#${ad}-kn)`} />
        <path d={`M${dis.slice(4, 21).join(" L")}`} stroke="#eef7fa" strokeWidth={2.5} fill="none" opacity={kenar * 0.9} />
        {/* damlalar */}
        {damla.map((d, i) => d.a > 0 ? <g key={`d${i}`} opacity={d.a}>
          <path d={`M${d.x},${(d.y - d.r * 2.2).toFixed(1)} Q${(d.x + d.r).toFixed(1)},${(d.y - d.r * 0.2).toFixed(1)} ${d.x},${(d.y + d.r).toFixed(1)} Q${(d.x - d.r).toFixed(1)},${(d.y - d.r * 0.2).toFixed(1)} ${d.x},${(d.y - d.r * 2.2).toFixed(1)} Z`} fill="#8fa6b4" opacity={0.75} />
          <circle cx={d.x - d.r * 0.3} cy={d.y - d.r * 0.3} r={d.r * 0.3} fill="#fff" opacity={0.8} />
        </g> : null)}
      </g>
      {/* ışık titremesi: ortam ışığı düşünce kadraj kararır (göz parıltısı en son söner) */}
      <rect x={0} y={0} width={1080} height={1920} fill="#000" opacity={(0.82 * (1 - cl(isik))).toFixed(3)} />
    </svg>
  );
};
