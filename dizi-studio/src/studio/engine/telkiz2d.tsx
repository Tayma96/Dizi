/* =====================================================================================
 * TELEFON CAMI VE EKRANDAN ÇIKAN KIZ (2D, GENEL; B17 "Kaydırma"). b12 `Telefon` (p.akis açıkken) bunları çizer.
 * Koordinat: TELEFON YEREL (ekran sol üst = 0,0; w 600, h 1270; AkisEkran ile aynı). Kavrama: MUTLAK (parmak ucu ekran px).
 *  p.su [[T,0..1]]       cam su yüzeyine döner: içerik dalgalanır (feTurbulence + feDisplacementMap, akar), boncuk damlalar birikir
 *  p.suHalka [[t,x,y,g]] o anda (x,y)'den yayılan su halkası (g güç)
 *  p.kiz = {
 *    el [[T,x,y,u,aci,cik]]  ekrandan çıkan SAĞ el: camdaki çıkış noktası (x,y), avuç genişliği u, parmak yönü aci (° , 0 = yukarı, saat yönü),
 *                            cik 0..1 (0 camın altında; parmak uçları, el, bilek sırayla çıkar; camın altında kalan kısım soluk ve dalgalı)
 *    elPoz [[T,0|1|2|3]]     0 doğal uzanış · 1 boşluğu yoklar (parmaklar sırayla oynar) · 2 üst kenara takılı (parmaklar kenara kıvrık, ezik) · 3 silkeleme
 *    kavra [[T,0..1]]        Ece'nin işaret parmağını sarar (parmak parmak, kesik); 0 bırakır
 *    asil {g [[T,0..1]] görünürlük, x, y?, s, kivR, kivL, bas, ufle, siper, gerR, gerL, cene, agiz, dis, sacDag [[T,v]] ...}  üst kenardan asılı üst gövde
 *    konus [{t, cues}]       asılıyken ağız (manifest ağız işaretleri; ses gelince aynı kaynaktan)
 *    sacUc [[T,0..1]]        saç uçları ekranın alt kenarından taşar, telefonun altından damlar
 *    sacGer [[T,y,kop]]      bir tutam saç üst kenara (kayan dikişe) sıkışır, y'ye kadar lastik gibi gerilip incelir (dikişte ezik iz); kop 0..1 koptu; sacGerX (0..1)
 *    bacakSik [[T,g,ger]]    gecelik altından inen bacak ekranın alt kenarına takılı (bilek kenarın altında, ezik baldır); ger kaydırmada gerilme; bacakSikX
 *    kizar [[T,0..1]]        sıkışan parmak uçları kızarır
 *  }
 *  p.yansima [[T,0..1]]  ekran kararır; camda Ece'nin yüzü ve omzunun üstünde arkadaki TV yansır (tv [[T,mod]]: 5 karlı, 6 halka)
 * ===================================================================================== */
import React from "react";
import { random } from "remotion";
import { ElAnatomik, type ElPoz } from "./el";
import { KuyuKiz, KuyuSac, KuyuDamla, KuyuBacak, KUYU_RENK, KUYU_KAVRA, kuyuYokla } from "./kuyukiz2d";
import { HalkaYayin } from "./halka2d";
import { Character } from "../rig/Character";
import { castById } from "../cast";
import { kf, kf1, basamak, type Prm } from "./anahtar";

const { TEN, TEN_K, TIRNAK, O } = KUYU_RENK;
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const D2R = Math.PI / 180;
type V2 = [number, number];

/** ağız açıklığı (0..1), manifest ağız işaretlerinden (viseme) */
export const agizAc = (konus: Prm[] | undefined, t: number): number => {
  for (const k of konus ?? []) {
    const cues = (k.cues ?? []) as { t: number; v: string }[];
    const u = t - (k.t as number);
    if (u < 0 || !cues.length || u > cues[cues.length - 1].t + 0.2) continue;
    let v = "X";
    for (const c of cues) if (c.t <= u) v = c.v;
    return ({ A: 0.95, E: 0.6, I: 0.35, O: 0.75, U: 0.45, M: 0, L: 0.3, F: 0.2, X: 0 } as Record<string, number>)[v] ?? 0.4;
  }
  return 0;
};

/* ------------------------------------------------------------------ cam su yüzeyi */
export const SuFiltre: React.FC<{ id: string; g: number; t: number }> = ({ id, g, t }) => (
  <filter id={id} x="-20%" y="-20%" width="140%" height="140%">
    <feTurbulence type="fractalNoise" baseFrequency={`${0.009 + 0.0015 * Math.sin(t * 0.7)} ${0.013 + 0.002 * Math.sin(t * 0.53)}`} numOctaves={2} seed={7} result="n" />
    <feOffset in="n" dx={(t * 46) % 400} dy={(t * 31) % 400} result="n2" />
    <feDisplacementMap in="SourceGraphic" in2="n2" scale={34 * g} xChannelSelector="R" yChannelSelector="G" />
  </filter>
);

/** camın üstünde boncuk damlalar + yayılan halkalar (telefon yerel) */
export const SuCam: React.FC<{ g: number; t: number; halkalar: number[][]; w: number; h: number }> = ({ g, t, halkalar, w, h }) => {
  const n = Math.floor(46 * cl(g));
  return (
    <g>
      {g > 0.01 ? <rect width={w} height={h} fill="#7a96a4" opacity={0.1 * g} style={{ mixBlendMode: "multiply" }} /> : null}
      {halkalar.map(([t0, x, y, gg], i) => {
        const u = t - t0;
        if (u < 0 || u > 1.6) return null;
        return <g key={`h${i}`}>{[0, 0.22, 0.44].map((d, j) => {
          const uu = u - d;
          if (uu <= 0) return null;
          const r = 30 + 330 * Math.pow(uu / 1.6, 0.7);
          const op = (gg ?? 1) * (1 - uu / 1.6) * 0.55;
          return <g key={j}><circle cx={x} cy={y} r={r} fill="none" stroke="#ffffff" strokeWidth={5} opacity={op} /><circle cx={x} cy={y + 4} r={r} fill="none" stroke="#000" strokeWidth={4} opacity={op * 0.5} /></g>;
        })}</g>;
      })}
      {new Array(n).fill(0).map((_, i) => {
        const x = 30 + random(`sb${i}`) * (w - 60), y = 70 + random(`sby${i}`) * (h - 140);
        const r = 5 + 15 * Math.pow(random(`sbr${i}`), 2);
        const ak = random(`sbk${i}`) > 0.86 ? ((t * 40 * (0.5 + random(`sbv${i}`))) % 200) : 0;     // bazıları süzülür
        return <g key={i} transform={`translate(${x} ${y + ak})`}>
          <ellipse cx={0} cy={0} rx={r} ry={r * 1.08} fill="#cfe2ea" opacity={0.18} />
          <path d={`M ${-r * 0.8} ${r * 0.25} Q 0 ${r * 1.15} ${r * 0.8} ${r * 0.25}`} stroke="#000" strokeWidth={Math.max(1.5, r * 0.18)} fill="none" opacity={0.32} />
          <circle cx={-r * 0.35} cy={-r * 0.38} r={r * 0.26} fill="#fff" opacity={0.9} />
          {ak > 0 ? <path d={`M 0 ${-r} L 0 ${-r - ak * 0.6}`} stroke="#dff0f6" strokeWidth={r * 0.5} opacity={0.12} strokeLinecap="round" /> : null}
        </g>;
      })}
    </g>
  );
};

/* ------------------------------------------------------------------ ekrandan çıkan el (telefon yerel) */
const POZLAR = (k: number, t: number): ElPoz =>
  k < 0.5 ? { parmak: [{ yay: -10, kiv: 0.16 }, { yay: -3, kiv: 0.12 }, { yay: 5, kiv: 0.15 }, { yay: 13, kiv: 0.22 }], bas: { aci: 50, kiv: 0.15, acik: 0.75 }, yuz: "sirt" }
    : k < 1.5 ? kuyuYokla(1, t)
    : k < 2.5 ? KUYU_KAVRA
    : { parmak: [{ yay: -16, kiv: 0.05 }, { yay: -5, kiv: 0.04 }, { yay: 7, kiv: 0.05 }, { yay: 18, kiv: 0.08 }], bas: { aci: 62, kiv: 0.05, acik: 1 }, yuz: "sirt" };

export const CikanEl: React.FC<{ x: number; y: number; u: number; aci: number; cik: number; poz: number; t: number; kizar?: number; ad: string }> = ({ x, y, u, aci, cik, poz, t, kizar = 0, ad }) => {
  // aci: parmak yönü (0 = yukarı). El, çıkış noktasından parmak yönünde dışarı kayar; bilek çıkınca ön kol kameraya doğru açılır.
  const silk = poz > 2.5 ? Math.sin(t * 26) * 9 : 0;
  const a = aci + silk;
  const r = (a - 90) * D2R;                       // ekranda parmak yönü
  const dx = Math.cos(r), dy = Math.sin(r);
  const L = u * 2.2;                              // bilekten parmak ucuna
  const c = cl(cik);
  const ileri = -L + (L + u * 1.3) * c;           // bileğin çıkış noktasına göre konumu (parmak yönünde)
  const W: V2 = [x + dx * ileri, y + dy * ileri];
  const elPoz = POZLAR(poz, t);
  const kiv = poz > 1.5 && poz < 2.5 ? 0.35 : 0;
  const el = (renk: string, gol: string, tir: string) => <ElAnatomik x={W[0]} y={W[1]} aci={a - 90} u={u} ten={renk} golge={gol} tirnak={tir} cizgi={Math.max(2.5, u * 0.022)} cizgiRenk={O} poz={elPoz} ayna detay={1} uzun={1.16} ince={0.9} parmakKiv={kiv} boy={poz > 1.5 && poz < 2.5 ? 0.82 : 1} bilekGen={0.58} />;
  // camın düzlemi: çıkış noktasından geçen, parmak yönüne dik çizgi; öndeki kısım dışarıda (net), arkası camın altında (soluk, dalgalı)
  const nx = -dy, ny = dx, B = 3000;
  const on = `M ${x + nx * B} ${y + ny * B} L ${x - nx * B} ${y - ny * B} L ${x - nx * B + dx * B} ${y - ny * B + dy * B} L ${x + nx * B + dx * B} ${y + ny * B + dy * B} Z`;
  const arka = `M ${x + nx * B} ${y + ny * B} L ${x - nx * B} ${y - ny * B} L ${x - nx * B - dx * B} ${y - ny * B - dy * B} L ${x + nx * B - dx * B} ${y + ny * B - dy * B} Z`;
  // ön kol (bilek dışarıdaysa): çıkış noktasından bileğe, kameraya doğru genişler
  const onKol = ileri > 0 ? (() => {
    const w0 = u * 0.5, w1 = u * 0.6;
    return <g>
      <path d={`M ${x + nx * w0 / 2} ${y + ny * w0 / 2} L ${W[0] + nx * w1 / 2} ${W[1] + ny * w1 / 2} L ${W[0] - nx * w1 / 2} ${W[1] - ny * w1 / 2} L ${x - nx * w0 / 2} ${y - ny * w0 / 2} Z`} fill={TEN} stroke={O} strokeWidth={Math.max(2.5, u * 0.022)} strokeLinejoin="round" />
      <path d={`M ${x + nx * w0 * 0.25} ${y + ny * w0 * 0.25} L ${W[0] + nx * w1 * 0.28} ${W[1] + ny * w1 * 0.28}`} stroke="#e8f0f2" strokeWidth={u * 0.03} opacity={0.55} />
      <path d={`M ${x * 0.5 + W[0] * 0.5 - nx * w1 * 0.15} ${y * 0.5 + W[1] * 0.5 - ny * w1 * 0.15} q ${dx * 20} ${dy * 20} ${dx * 40 + nx * 6} ${dy * 40 + ny * 6}`} stroke={TEN_K} strokeWidth={u * 0.012} fill="none" opacity={0.7} />
    </g>;
  })() : null;
  return (
    <g>
      <defs>
        <clipPath id={`ceO${ad}`}><path d={on} /></clipPath>
        <clipPath id={`ceA${ad}`}><path d={arka} /></clipPath>
      </defs>
      <g clipPath={`url(#ceA${ad})`} opacity={0.38} style={{ filter: "blur(3px)" }}>{el("#8aa4b0", "#5a7480", "#2a2a30")}</g>
      <g clipPath={`url(#ceO${ad})`}>{onKol}{el(TEN, TEN_K, TIRNAK)}</g>
      {/* ıslak parlaklık: çıkış noktasında su halkası (yüzeyi delen el) */}
      <ellipse cx={x} cy={y} rx={u * 0.75} ry={u * 0.3} transform={`rotate(${a} ${x} ${y})`} fill="none" stroke="#e8f6ff" strokeWidth={4} opacity={0.5 * c * (1 - 0.5 * c)} />
      {kizar > 0.01 ? <g opacity={kizar * 0.5} style={{ mixBlendMode: "multiply" }}>{[0, 1, 2, 3].map((i) => { const p: V2 = [W[0] + dx * L * 0.95 + nx * u * (0.36 - i * 0.24), W[1] + dy * L * 0.95 + ny * u * (0.36 - i * 0.24)]; return <circle key={i} cx={p[0]} cy={p[1]} r={u * 0.16} fill="#d0606a" />; })}</g> : null}
    </g>
  );
};

/* ------------------------------------------------------------------ Ece'nin işaret parmağını saran el (MUTLAK ekran px) */
/** C: parmak ucu merkezi, u: parmak boyunca uçtan köke birim yön, W: parmak genişliği, k: sarma 0..1 (parmak parmak), U: kızın avuç genişliği */
export const KavraArka: React.FC<{ C: V2; u: V2; W: number; k: number; U: number; t: number }> = ({ C, u, W, k, U, t }) => {
  if (k <= 0.001) return null;
  const n: V2 = [-u[1], u[0]];
  const s = 1.6 * W;                                    // avuç merkezi uçtan bu kadar geride
  const P: V2 = [C[0] + u[0] * s + n[0] * (W * 0.55 + U * 0.38), C[1] + u[1] * s + n[1] * (W * 0.55 + U * 0.38)];
  const aci = (Math.atan2(-n[1], -n[0]) * 180) / Math.PI;   // parmaklar parmağın karşı kenarına
  const bilek: V2 = [P[0] + n[0] * U * 0.62, P[1] + n[1] * U * 0.62];
  return (
    <g opacity={cl(k * 4)}>
      {/* ön kol: camdan (sol aşağı) bileğe */}
      <path d={`M ${bilek[0] + n[0] * 420 - u[0] * 60} ${bilek[1] + n[1] * 420 - u[1] * 60} L ${bilek[0] - u[0] * U * 0.3} ${bilek[1] - u[1] * U * 0.3} L ${bilek[0] + u[0] * U * 0.3} ${bilek[1] + u[1] * U * 0.3} L ${bilek[0] + n[0] * 420 + u[0] * 120} ${bilek[1] + n[1] * 420 + u[1] * 120} Z`} fill={TEN} stroke={O} strokeWidth={5} strokeLinejoin="round" />
      <ElAnatomik x={bilek[0]} y={bilek[1]} aci={aci} u={U} ten={TEN} golge={TEN_K} tirnak={TIRNAK} cizgi={5} cizgiRenk={O}
        poz={{ parmak: [{ yay: -4, kiv: 0.5 }, { yay: -1, kiv: 0.52 }, { yay: 2, kiv: 0.55 }, { yay: 5, kiv: 0.6 }], bas: { aci: 40, kiv: 0.3 + 0.1 * Math.sin(t * 3), acik: 0.5 }, yuz: "avuc" }}
        detay={1} uzun={1.16} ince={0.9} bilekGen={0.58} />
    </g>
  );
};
export const KavraOn: React.FC<{ C: V2; u: V2; W: number; k: number; U: number; t: number }> = ({ C, u, W, k, U, t }) => {
  if (k <= 0.001) return null;
  const n: V2 = [-u[1], u[0]];
  const q = W / 100;                                    // ölçek: Ece'nin parmak eni (eski 100 px)
  // dört parmak Ece'nin parmağının ÜSTÜNDEN (izleyiciye dönük) karşı kenara dolanır; uçlar karşı kenarın arkasına kıvrılır.
  // tırnak boğumdan sonra yalnız UÇTA ve parmak yönünde; parmak eni (U*g) Ece'nin parmağından ince-uzun (korku eli)
  const parmak = [{ s: 1.05 * W, g: 0.2 }, { s: 1.05 * W + U * 0.235, g: 0.21 }, { s: 1.05 * W + U * 0.46, g: 0.2 }, { s: 1.05 * W + U * 0.66, g: 0.17 }];
  return (
    <g>
      {parmak.map(({ s, g }, i) => {
        // her parmak kendi sırasıyla, kesik kesik sarar
        const ki = cl((k - i * 0.16) / 0.42);
        const kq = Math.floor(ki * 6) / 6;
        if (kq <= 0.01) return null;
        const w = U * g;
        const A: V2 = [C[0] + u[0] * s + n[0] * (W / 2 + w * 0.45), C[1] + u[1] * s + n[1] * (W / 2 + w * 0.45)];
        const span = (W + w * 0.5) * kq;
        const E: V2 = [A[0] - n[0] * span + u[0] * 14 * q * kq, A[1] - n[1] * span + u[1] * 14 * q * kq];
        const M: V2 = [(A[0] + E[0]) / 2 - u[0] * 12 * q * kq, (A[1] + E[1]) / 2 - u[1] * 12 * q * kq];
        const d = `M ${A[0]} ${A[1]} Q ${M[0]} ${M[1]} ${E[0]} ${E[1]}`;
        const ang = Math.atan2(E[1] - M[1], E[0] - M[0]);
        const sk = 0.6 * q * Math.sin(t * 7 + i);       // ince seğirme
        const o = Math.max(2.5, 4 * q);
        return (
          <g key={i} transform={`translate(${u[0] * sk} ${u[1] * sk})`}>
            {/* parmağın Ece'nin parmağına düşen gölgesi (temas: iç içe geçme yok, üstünde yatar) */}
            <path d={d} stroke="#000" strokeWidth={w * 1.25} strokeLinecap="round" fill="none" opacity={0.22} transform={`translate(${u[0] * w * 0.22} ${u[1] * w * 0.22})`} />
            <path d={d} stroke={O} strokeWidth={w + o * 2} strokeLinecap="round" fill="none" />
            <path d={d} stroke={TEN_K} strokeWidth={w} strokeLinecap="round" fill="none" />
            <path d={d} stroke={TEN} strokeWidth={w * 0.72} strokeLinecap="round" fill="none" transform={`translate(${-u[0] * w * 0.08} ${-u[1] * w * 0.08})`} />
            {/* boğum kırışıkları (parmak boyunca 2 boğum) + ıslak parlaklık */}
            {[0.38, 0.7].map((v, j) => {
              const r: V2 = [A[0] + (E[0] - A[0]) * v, A[1] + (E[1] - A[1]) * v];
              if (v > kq) return null;
              return <path key={j} d={`M ${r[0] + u[0] * w * 0.36} ${r[1] + u[1] * w * 0.36} Q ${r[0] - n[0] * 5 * q} ${r[1] - n[1] * 5 * q} ${r[0] - u[0] * w * 0.36} ${r[1] - u[1] * w * 0.36}`} stroke={TEN_K} strokeWidth={2.6 * q} fill="none" />;
            })}
            <path d={`M ${A[0] - u[0] * w * 0.2} ${A[1] - u[1] * w * 0.2} Q ${M[0] - u[0] * w * 0.22} ${M[1] - u[1] * w * 0.22} ${E[0] - u[0] * w * 0.18} ${E[1] - u[1] * w * 0.18}`} stroke="#f2f8fa" strokeWidth={3 * q} fill="none" opacity={0.55} />
            {/* kırık, morarmış tırnak: yalnız uçta */}
            {kq > 0.6 ? <g transform={`translate(${E[0]} ${E[1]}) rotate(${(ang * 180) / Math.PI})`}>
              <path d={`M ${-w * 0.34} ${-w * 0.24} L ${-w * 0.02} ${-w * 0.26} L ${w * 0.05} ${-w * 0.1} L ${-w * 0.03} ${w * 0.02} L ${w * 0.04} ${w * 0.18} L ${-w * 0.34} ${w * 0.22} Z`} fill={TIRNAK} stroke={O} strokeWidth={1.8 * q} strokeLinejoin="round" />
              <path d={`M ${-w * 0.28} ${-w * 0.12} L ${-w * 0.08} ${-w * 0.14}`} stroke="#8a7a86" strokeWidth={1.6 * q} opacity={0.7} />
            </g> : null}
          </g>
        );
      })}
    </g>
  );
};

/* ------------------------------------------------------------------ kız katmanı (telefon yerel, cam ÜSTÜNDE) */
export const TelKiz: React.FC<{ q: Prm; tg: number; w: number; h: number }> = ({ q, tg, w, h }) => {
  const out: React.ReactNode[] = [];
  // saç uçları alt kenardan taşar
  const su = kf1(q.sacUc, tg, 0);
  if (su > 0.01) out.push(<g key="su" transform={`translate(${w * 0.46} ${h - 40}) scale(7)`}><KuyuSac x={0} y={0} gen={34} boy={6 + 18 * su} t={tg} n={30} tohum="tsu" on /><KuyuDamla uclar={[[-8, 16 + 16 * su], [2, 20 + 18 * su], [10, 15 + 14 * su]]} t={tg} tohum="tsd" g={su} boy={60} /></g>);
  // gerilen saç tutamı: üst kenara (kayan videonun dikiş çizgisine) SIKIŞIR; dikişte tutam ezilip tek demete incelir
  // (ezik iz: kenarda yassı koyu bant + iki parlak kırışık), aşağıda başa doğru açılır; kop: koptu, kenara doğru toplanır
  if (q.sacGer) {
    const [gy, kop] = kf(q.sacGer, tg, [0, 0]);
    if (gy > 1) {
      const top = 18, x0 = w * ((q.sacGerX as number | undefined) ?? 0.42), boy = (gy - top) * (1 - kop * kop);
      const ger = cl((gy - top) / 600);                                   // gerilme: uzadıkça incelir
      const ince = 1 - 0.3 * ger;
      const s: React.ReactNode[] = [];
      for (let i = 0; i < 16; i++) {
        const r = random(`sg${i}`), r2 = random(`sgb${i}`);
        const xt = x0 + (r - 0.5) * 20;                                     // dikişte sıkışık demet
        const xs = x0 + (r - 0.5) * 170 * (0.6 + 0.4 * (1 - ger)) + (kop > 0 ? Math.sin(tg * 30 + i) * 14 * kop : 0);
        const xm = x0 + (r - 0.5) * 110 + (r2 - 0.5) * 30;               // dikişin hemen altında yelpaze gibi açılır                    // gergin: orta kısım düz ve dar
        s.push(<path key={i} d={`M ${xt} ${top} Q ${xm} ${top + boy * 0.3} ${xs} ${top + boy}`} stroke={i % 4 === 1 ? "#2a2e34" : "#07080a"} strokeWidth={(5 + 7 * random(`sgw${i}`)) * ince} fill="none" strokeLinecap="round" />);
        // ıslak, gergin tel parıltısı: koyu videoda tutamı okutur
        if (i % 3 === 0) s.push(<path key={`h${i}`} d={`M ${xt + 1} ${top + 4} Q ${xm + 1} ${top + boy * 0.3} ${xs + 1} ${top + boy * 0.92}`} stroke="#8a96a2" strokeWidth={1.6} fill="none" opacity={0.75 * (1 - kop)} />);
      }
      // gerginlik parıltısı (ıslak, gergin tel)
      s.push(<path key="p" d={`M ${x0 - 3} ${top + 6} Q ${x0 - 4} ${top + boy * 0.5} ${x0 + 10} ${top + boy * 0.9}`} stroke="#6a7480" strokeWidth={1.4} fill="none" opacity={0.55 * (1 - kop)} />);
      // ezik iz: dikişte yassılmış demet
      if (kop < 0.5) s.push(<g key="ez" opacity={1 - kop * 2}>
        <rect x={x0 - 20} y={top - 5} width={40} height={12} rx={4} fill="#050607" />
        <path d={`M ${x0 - 12} ${top + 6} Q ${x0} ${top + 9 + 3 * ger} ${x0 + 12} ${top + 6}`} stroke="#4a525c" strokeWidth={1.6} fill="none" />
        <path d={`M ${x0 - 10} ${top - 2} l 20 0`} stroke="#8a949e" strokeWidth={1} opacity={0.6} />
      </g>);
      out.push(<g key="sg">{s}</g>);
    }
  }
  // sıkışan bacak: gecelik altından inen bacak, ekranın ALT kenarına takılı (ayak bileği kenarın altında, kenar baldırı ezer);
  // bacakSik [[T, g, ger]] (ger: kaydırmada gerilip boşalır), bacakSikX (0..1)
  if (q.bacakSik) {
    const [bg, bger] = kf(q.bacakSik, tg, [0, 0]);
    if (bg > 0.01) {
      const bx = w * ((q.bacakSikX as number | undefined) ?? 0.84), bs = (q.bacakSikS as number | undefined) ?? 8;
      const uz = 1 + 0.22 * bger;                                         // gerilme: dikey uzama
      const y0 = h - 56 * bs * uz;                                        // bilek tam alt kenarda
      out.push(<g key="bs" opacity={cl(bg * 2)}>
        <defs><clipPath id="tkBacak"><rect x={0} y={0} width={w} height={h - 2} /></clipPath>
          <linearGradient id="tkBacakG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity={0} /><stop offset="0.18" stopColor="#fff" stopOpacity={1} /></linearGradient>
          <mask id="tkBacakM"><rect x={0} y={y0 - 40} width={w} height={h} fill="url(#tkBacakG)" /></mask></defs>
        <g clipPath="url(#tkBacak)" mask="url(#tkBacakM)">
          <g transform={`translate(${bx} ${y0}) scale(${bs} ${bs * uz})`}><KuyuBacak t={tg} kiv={4 + 3 * Math.sin(tg * 7) * (1 - bger)} kipir={1} sal={0.3} ad="tkb" /></g>
        </g>
        {/* kenarın ezdiği baldır: yassı şişkinlik + koyu baskı çizgisi */}
        <ellipse cx={bx + 2} cy={h - 8} rx={30 + 6 * bger} ry={7} fill={TEN} stroke={O} strokeWidth={2} />
        <path d={`M ${bx - 30} ${h - 3} L ${bx + 34} ${h - 3}`} stroke="#120c10" strokeWidth={5} strokeLinecap="round" />
        <path d={`M ${bx - 18} ${h - 14} Q ${bx} ${h - 18 - 4 * bger} ${bx + 20} ${h - 14}`} stroke={TEN_K} strokeWidth={2.2} fill="none" />
      </g>);
    }
  }
  // asılı üst gövde
  const A = q.asil as Prm | undefined;
  if (A) {
    const g = kf1(A.g, tg, 0);
    if (g > 0.01) {
      const v = (k: string, d = 0) => kf1(A[k], tg, d);
      const konusAgiz = agizAc(q.konus, tg);
      out.push(
        <g key="as" opacity={cl(g * 3)} transform={`translate(${v("x", w / 2)} ${v("y", 18)}) scale(${v("s", 18)})`}>
          <KuyuKiz poz="asil" t={tg} kivR={v("kivR", 0.5)} kivL={v("kivL", 0.5)} bas={v("bas")} ufle={v("ufle")} siper={v("siper")} gerR={v("gerR")} gerL={v("gerL")}
            cene={v("cene")} agiz={Math.max(v("agiz"), konusAgiz)} dis={v("dis")} sacDag={v("sacDag")} damla={v("damla", 1)} goz={v("goz")} govdeSon={v("govdeSon", 60)} ad="tas" />
        </g>,
      );
    }
  }
  // ekrandan çıkan sağ el
  if (q.el) {
    const [x, y, u, aci, cik] = kf(q.el, tg, [w / 2, h / 2, 200, 0, 0]);
    if (cik > 0.001 && kf1(q.kavra, tg, 0) < 0.02) out.push(<CikanEl key="el" x={x} y={y} u={u} aci={aci} cik={cik} poz={basamak<number>(q.elPoz, tg, 0)} t={tg} kizar={kf1(q.kizar, tg, 0)} ad="tke" />);
  }
  return <g>{out}</g>;
};

/* ------------------------------------------------------------------ kararan ekranda yansıma (telefon yerel) */
export const EkranYansima: React.FC<{ g: number; tg: number; f: number; w: number; h: number; tv: number; tvT: number; tvG: number }> = ({ g, tg, f, w, h, tv, tvT, tvG }) => {
  if (g <= 0.01) return null;
  const ece = castById("ece_sivil");
  return (
    <g>
      <rect width={w} height={h} fill="#050608" opacity={cl(g * 1.3)} />
      <g opacity={0.42 * g} style={{ filter: "blur(3px)" }}>
        {/* omzunun üstünde, arkadaki TV (aynalı) */}
        {tvG > 0.01 ? <g transform={`translate(${w * 0.08} ${h * 0.12}) scale(1.55)`} opacity={tvG}>
          <rect x={-4} y={-4} width={168} height={98} fill="#101114" />
          <HalkaYayin mod={tv} tt={tvT} f={f} uid="yns" />
        </g> : null}
        {tvG > 0.01 ? <ellipse cx={w * 0.08 + 124} cy={h * 0.12 + 70} rx={240} ry={160} fill="#cfe0ff" opacity={0.12 * tvG} /> : null}
        {/* Ece'nin yüzü (aynalı, ekrana eğik bakar) */}
        <g transform={`translate(${w * 1.02} ${h * 0.2}) scale(-1 1)`}>
          <Character look={ece} size={1500} pose={{ emotion: "alayci", lookX: 0.05, lookY: 0.5, tilt: 4, golgesiz: true, hideLegs: true, seed: 3 }} />
        </g>
      </g>
      <path d={`M 40 80 L 220 80 L 40 560 Z`} fill="#ffffff" opacity={0.05 * g} />
    </g>
  );
};
