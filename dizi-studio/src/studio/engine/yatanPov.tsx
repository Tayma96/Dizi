/* =====================================================================================
 * YATAN POV (GENEL; B18 P2): yerde sırtüstü yatan karakterin GÖZÜNDEN tavana bakış. Üstüne eğilen karakterler, göz kapağının
 * ağır ağır açılışı, odak (bulanık -> net), göz takibi (bakış kayınca dünya ters yöne kayar), lens dibinde eller, doğrulma.
 * Inserts18 b8_market görünümü "yatPov" (aynı sahne saatiyle yan dünyasına kesilir).
 * p.yatPov = {
 *   kar  : [{ ...Inserts16 karakter alanları (id, duygu, konus, bak, elL/elR ...), bas: [[t, hx, hy, boy, aci°]] }]
 *          bas = başın EKRAN merkezi + boy (px) + eğilme açısı (+ saat yönü; sağdan eğilen negatif). Ayak noktası buradan hesaplanır,
 *          karakter ayak noktası çevresinde döner (yatanın üstüne eğilen gövde).
 *   goz  : [[t, 0..1]] göz açıklığı (0 kapalı) · bulan: [[t, px]] odak bulanıklığı · bak: [[t, dx, dy]] bakış kayması (px)
 *   kalk : [[t, 0..1]] doğrulma (0 yatık: tavan; 1 oturur/ayakta: tavan yukarı kayar, yüzler göz hizasına iner)
 *   el   : [{ yer: [[t, x, y, u, aci]], poz, ayna, kol: [ox, oy] (önkolun öbür ucu: ekran dışı ya da sahibinin omzu), kolEn: [el, kol] genişlik çarpanı, ten, golge, kolRenk, gor: [[t0, t1]] }]
 *          lens dibindeki anatomik eller (ön plan; odak bulanıklığı ayrı: elBulan [[t, px]])
 *   sarsi: [[t, px]] baş dönmesi sallantısı · isik: floresan gücü
 * }
 * Hepsi kendi çizimimiz (CC0 gerekmez); eller engine/el (anatomik).
 * ===================================================================================== */
import React from "react";
import { AbsoluteFill, random } from "remotion";
import { karakter } from "./Inserts16";
import { ElAnatomik } from "./el";
import { kf, kf1, type Prm } from "./anahtar";

const SVG: React.FC<{ children: React.ReactNode; filter?: string }> = ({ children, filter }) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", filter }}>{children}</svg>
);
const aralik = (a: unknown, t: number) => !a || (a as number[][]).some(([x, y]) => t >= x && t < y);
const BAS_ORAN = 0.8;   // Character: baş merkezi ayaktan 0,8·boy yukarıda

/** market tavanı (yerden bakış): asma tavan karoları (hafif perspektif), iki floresan panel, duman dedektörü, güvenlik kamerası kubbesi */
const TavanMarket: React.FC<{ f: number; isik: number }> = ({ f, isik }) => {
  const kar: React.ReactNode[] = [];
  for (let r = -3; r <= 8; r++) {
    const y = 960 + r * 260 - 700;
    kar.push(<line key={`h${r}`} x1={-600} y1={y} x2={1680} y2={y + r * 6} stroke="#b8bcbf" strokeWidth={5} />);
  }
  for (let c = -3; c <= 7; c++) {
    const x = 540 + (c - 2) * 300;
    kar.push(<line key={`v${c}`} x1={x - (c - 2) * 30} y1={-600} x2={x + (c - 2) * 30} y2={2500} stroke="#b8bcbf" strokeWidth={5} />);
  }
  const titre = random(`ytv${Math.floor(f / 2)}`) > 0.985 ? 0.82 : 1;
  const panel = (x: number, y: number, k: string) => (
    <g key={k}>
      <rect x={x - 190} y={y - 70} width={380} height={140} fill="#e9ecee" stroke="#9ea4a8" strokeWidth={6} />
      <rect x={x - 170} y={y - 52} width={340} height={104} fill="#ffffff" opacity={0.96 * titre} />
      {[0, 1, 2].map((i) => <line key={i} x1={x - 170} y1={y - 26 + i * 26} x2={x + 170} y2={y - 26 + i * 26} stroke="#dfe4e8" strokeWidth={3} />)}
    </g>
  );
  return (
    <g>
      <rect x={-600} y={-600} width={2280} height={3120} fill="#d8dbdc" />
      <rect x={-600} y={-600} width={2280} height={3120} fill="url(#ytvG)" />
      {kar}
      {panel(330, 420, "p1")}
      {panel(790, 1380, "p2")}
      <circle cx={860} cy={560} r={34} fill="#f2f2ee" stroke="#a8aca8" strokeWidth={4} />
      <circle cx={860} cy={560} r={8} fill="#c43a2a" opacity={Math.floor(f / 24) % 3 === 0 ? 1 : 0.3} />
      <ellipse cx={210} cy={1520} rx={70} ry={56} fill="#2a2e34" />
      <ellipse cx={200} cy={1508} rx={34} ry={22} fill="#5a6470" opacity={0.6} />
      {/* floresan parlaması (göz kamaşır) */}
      <ellipse cx={330} cy={420} rx={420} ry={260} fill="#fffdf6" opacity={0.22 * isik} />
      <ellipse cx={790} cy={1380} rx={420} ry={260} fill="#fffdf6" opacity={0.18 * isik} />
    </g>
  );
};

export const YatanPovSahne: React.FC<{ p: Prm; tg: number; f: number; fps: number; t0f: number }> = ({ p, tg, f, fps, t0f }) => {
  const o = p.yatPov as Prm;
  const goz = Math.max(0, Math.min(1, kf1(o.goz, tg, 1)));
  const bulan = kf1(o.bulan, tg, 0);
  const [bx, by] = kf(o.bak, tg, [0, 0]);
  const kalk = kf1(o.kalk, tg, 0);
  const sr = kf1(o.sarsi, tg, 0);
  const isik = kf1(o.isik, tg, 1);
  const sx = sr * (Math.sin(f * 0.21) * 0.7 + Math.sin(f * 0.53 + 1) * 0.3), sy = sr * (Math.sin(f * 0.17 + 2) * 0.6 + Math.sin(f * 0.41) * 0.4);
  // dünya: bakış kayması (ters yön) + doğrulma (tavan yukarı kaçar, yüzler göz hizasına iner) + sallantı
  const dx = -bx + sx, dy = -by + sy + kalk * 900;
  const dunya = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${(sr * 0.08 * Math.sin(f * 0.13)).toFixed(2)}deg)`;
  const kars = ((o.kar ?? []) as Prm[]).map((q, i) => {
    const [hx, hy, boy, aci] = kf(q.bas, tg, [540, 700, 2400, 0]);
    const L = BAS_ORAN * boy, th = (aci * Math.PI) / 180;
    const fx = hx - L * Math.sin(th), fy = hy + L * Math.cos(th);
    const k = karakter(q.id as string, { ...q, yer: [[0, fx, fy, boy]] }, tg, f, fps, t0f);
    if (!k) return null;
    return (
      <div key={i} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `rotate(${aci.toFixed(2)}deg)`, transformOrigin: `${fx.toFixed(1)}px ${fy.toFixed(1)}px` }}>
        {k.govde}{k.on}
      </div>
    );
  });
  const eller = ((o.el ?? []) as Prm[]).filter((e) => aralik(e.gor, tg)).map((e, i) => {
    const [x, y, u, aci] = kf(e.yer, tg, [540, 960, 200, -90]);
    const [ox, oy] = (e.kol as number[] | undefined) ?? [1300, 2300];
    const ten = (e.ten as string | undefined) ?? "#f0c8a8";
    // kolEn: [el ucu, kol ucu] genişlik çarpanı. Kol kameraya doğru uzanıyorsa (omuz uzakta) ikinci değer küçük verilir.
    const [en0, en1] = (e.kolEn as number[] | undefined) ?? [0.62, 1.05];
    const w0 = u * en0, w1 = u * en1;
    const ang = Math.atan2(oy - y, ox - x), nx = -Math.sin(ang), ny = Math.cos(ang);
    const kol = `M ${x + nx * w0 / 2} ${y + ny * w0 / 2} L ${ox + nx * w1 / 2} ${oy + ny * w1 / 2} L ${ox - nx * w1 / 2} ${oy - ny * w1 / 2} L ${x - nx * w0 / 2} ${y - ny * w0 / 2} Z`;
    return (
      <g key={i}>
        <path d={kol} fill={(e.kolRenk as string | undefined) ?? ten} stroke="#2b1d1a" strokeWidth={Math.max(2, u * 0.03)} />
        <ElAnatomik x={x} y={y} aci={aci} u={u} poz={(e.poz as string | undefined) ?? "dogal"} ayna={!!e.ayna} ten={ten} golge={e.golge as string | undefined} detay={1} />
      </g>
    );
  });
  const elBulan = kf1(o.elBulan, tg, 0);
  const acik = goz;   // göz kapakları: üst kapak yukarı, alt kapak aşağı; aralık yay biçimli
  const ust = 960 - acik * 1150, alt = 960 + acik * 1150;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#0a0a0c" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: dunya, transformOrigin: "540px 960px", filter: bulan > 0.2 ? `blur(${bulan.toFixed(1)}px)` : undefined }}>
        <SVG>
          <defs>
            <radialGradient id="ytvG" cx="0.4" cy="0.3" r="0.9"><stop offset="0" stopColor="#ffffff" stopOpacity={0.25} /><stop offset="1" stopColor="#8a9096" stopOpacity={0.35} /></radialGradient>
          </defs>
          <TavanMarket f={f} isik={isik} />
        </SVG>
        {kars}
      </div>
      {eller.length ? <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `translate(${(sx * 1.6).toFixed(1)}px, ${(sy * 1.6).toFixed(1)}px)`, filter: elBulan > 0.2 ? `blur(${elBulan.toFixed(1)}px)` : undefined }}><SVG>{eller}</SVG></div> : null}
      {/* göz kenarı kararması (vinyet) + kirpik gölgesi; kapaklar */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 58% at 50% 50%, rgba(0,0,0,0) 55%, rgba(10,6,6,${(0.55 - 0.25 * acik).toFixed(2)}) 100%)` }} />
      {acik < 0.999 ? (
        <SVG filter={`blur(${(18 - 10 * acik).toFixed(1)}px)`}>
          <path d={`M -200 -200 L 1280 -200 L 1280 ${ust + 120} Q 540 ${ust + 120 + 260 * (1 - acik) + 140 * acik} -200 ${ust + 120} Z`} fill="#140c0c" />
          <path d={`M -200 2120 L 1280 2120 L 1280 ${alt - 120} Q 540 ${alt - 120 - 200 * (1 - acik) - 100 * acik} -200 ${alt - 120} Z`} fill="#140c0c" />
          <path d={`M -200 ${ust + 120} Q 540 ${ust + 260} 1280 ${ust + 120}`} stroke="#5a2a24" strokeWidth={40} fill="none" opacity={0.35 * (1 - acik)} />
        </SVG>
      ) : null}
    </AbsoluteFill>
  );
};
