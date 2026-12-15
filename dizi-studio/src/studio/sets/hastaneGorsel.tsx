/* =====================================================================================
 * HASTANE / EV KÂĞIT-RESİM VARLIKLARI (GENEL; B20'de yazıldı). Hepsi yerel cm biriminde, sol üst köşe orijinli düz çizimdir:
 * duvara (Dz2), eşya yüzüne (LDz), ele (esyaHastane) ya da ekran insert'ine (esles2d) aynı bileşen verilir.
 *   Brosur      {w,h,hal:"afis"|"brosur"|"solmus"}  özel hastane afişi/broşürü: sarışın, mavi gözlü gülümseyen model, altın kalp logosu.
 *                solmus: güneşte solmuş, bantlı: saç beyazlamış, yüz soluk, gözler koyu leke (B10 hayalet eşleşmesi)
 *   Foto        {w,h,foto:"anneElbise"|"aile"|"bos",soluk}  baskı fotoğraf (beyaz kenarlı)
 *   ResimDefteri{w,h,sayfa:"cizim"|"bos"}  spiralli defter sayfası; çizim: büyük kare içinde üç yuvarlak + paralel çizgiler + "7/24"
 *   Yelek       {w,h,isim,aski}  turuncu iş yeleği (reflektör şeritler, isimlik), istenirse askıda
 *   KuralKagidi {w,h,baslik,maddeler}  panoya iğneli kurallar kâğıdı (telefonda okunur punto)
 *   CctvIcerik  {w,h,T,saat,kanal}  güvenlik kamerası monitörü: 2×2 gri koridor görüntüsü, tarama çizgisi, REC, saat
 *   SaatYuz     {r,saat,ev,T,dur}  duvar saati (dur: durmuş, saniye ibresi yok)
 * ===================================================================================== */
import React from "react";
import { random } from "remotion";

const O = "#2a2420";

/* ---------------------------------------------------------------- broşür / afiş */
export const Brosur: React.FC<{ w: number; h: number; hal?: "afis" | "brosur" | "solmus"; id?: string }> = ({ w, h, hal = "afis", id = "br" }) => {
  const sol = hal === "solmus";
  const kagit = sol ? "#e6dcc0" : "#f8f2e4";
  const sac = sol ? "#e8e6de" : "#f0c860", sacG = sol ? "#c8c4b8" : "#c8962a";
  const ten = sol ? "#d8d6cc" : "#f4c8a8", tenG = sol ? "#b8b6ac" : "#d89a7a";
  const elb = sol ? "#a89a94" : "#c8242a";
  const altin = sol ? "#b8a888" : "#d8a830";
  const gok = sol ? ["#d8d8cc", "#e8e4d4"] : ["#9ac8e8", "#e4f0f8"];
  return (
    <g transform={`scale(${w / 100} ${h / 140})`}>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={gok[0]} /><stop offset="1" stopColor={gok[1]} /></linearGradient>
        <linearGradient id={`${id}a`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={sol ? "#bcb090" : "#b8862a"} /><stop offset="0.5" stopColor={sol ? "#d4c8a8" : "#f2d27a"} /><stop offset="1" stopColor={sol ? "#bcb090" : "#b8862a"} /></linearGradient>
        <clipPath id={`${id}c`}><rect x={6} y={26} width={88} height={84} /></clipPath>
        <filter id={`${id}f`}><feGaussianBlur stdDeviation={1.3} /></filter>
      </defs>
      <rect x={0} y={0} width={100} height={140} fill={kagit} stroke={O} strokeWidth={0.8} />
      {/* başlık bandı + logo */}
      <rect x={0} y={0} width={100} height={22} fill={`url(#${id}a)`} />
      <path d="M 14 8.5 C 14 4.5 8.5 4 8 8 C 7.5 4 2 4.5 2 8.5 C 2 12.5 8 16 8 17.5 C 8 16 14 12.5 14 8.5 Z" transform="translate(3 0)" fill={sol ? "#d8ccb0" : "#fff2c8"} stroke={sol ? "#8a7a5a" : "#7a5410"} strokeWidth={0.9} />
      <text x={22} y={11.5} fontFamily="Georgia, serif" fontWeight={700} fontSize={10} fill={sol ? "#6a5e4a" : "#4a2c08"}>Altın Kalp</text>
      <text x={22.5} y={18.5} fontFamily="Arial, sans-serif" fontWeight={700} fontSize={5.4} letterSpacing={0.6} fill={sol ? "#7a6e5a" : "#5a3a10"}>ÖZEL HASTANESİ</text>
      {/* portre: gökyüzü fonu, model göğüs çekimi, avucunda altın kalp (Elif'in rüyadaki pozu) */}
      <g clipPath={`url(#${id}c)`}>
        <rect x={6} y={26} width={88} height={84} fill={`url(#${id}g)`} />
        <ellipse cx={22} cy={40} rx={14} ry={6} fill="#ffffff" opacity={sol ? 0.2 : 0.55} />
        {/* arka saç */}
        <path d="M 30 58 Q 26 34 50 32 Q 74 34 70 58 L 74 96 Q 50 104 26 96 Z" fill={sac} stroke={O} strokeWidth={0.8} />
        {/* omuzlar, elbise */}
        <path d="M 14 112 Q 16 88 36 84 L 64 84 Q 84 88 86 112 Z" fill={elb} stroke={O} strokeWidth={0.8} />
        <path d="M 40 84 Q 50 92 60 84" fill={ten} stroke={O} strokeWidth={0.6} />
        <rect x={45} y={72} width={10} height={14} fill={ten} />
        {/* yüz */}
        <path d="M 37 56 Q 37 44 50 43 Q 63 44 63 56 Q 63 72 50 76 Q 37 72 37 56 Z" fill={ten} stroke={O} strokeWidth={0.8} />
        <path d="M 39 64 Q 44 72 50 73" stroke={tenG} strokeWidth={0.8} fill="none" opacity={0.6} />
        {/* ön saç (yana yatık perçem) */}
        <path d="M 35 58 Q 34 38 52 37 Q 66 38 65 56 Q 60 44 46 47 Q 40 50 35 58 Z" fill={sac} stroke={O} strokeWidth={0.7} />
        <path d="M 44 40 Q 52 38 60 44" stroke={sacG} strokeWidth={0.8} fill="none" />
        {/* gözler / ağız */}
        {sol ? (
          <g filter={`url(#${id}f)`}>
            <ellipse cx={44.5} cy={58} rx={3.4} ry={3.0} fill="#2a2624" opacity={0.85} />
            <ellipse cx={55.5} cy={58} rx={3.4} ry={3.0} fill="#2a2624" opacity={0.85} />
            <path d="M 46 67.5 Q 50 66.5 54 67.5" stroke="#5a5450" strokeWidth={1} fill="none" />
          </g>
        ) : (
          <g>
            <path d="M 41.5 54.5 Q 44.5 53 47.5 54.5" stroke="#6a4a2a" strokeWidth={0.7} fill="none" />
            <path d="M 52.5 54.5 Q 55.5 53 58.5 54.5" stroke="#6a4a2a" strokeWidth={0.7} fill="none" />
            <ellipse cx={44.5} cy={58} rx={2.2} ry={1.7} fill="#ffffff" stroke={O} strokeWidth={0.4} />
            <ellipse cx={55.5} cy={58} rx={2.2} ry={1.7} fill="#ffffff" stroke={O} strokeWidth={0.4} />
            <circle cx={44.8} cy={58} r={1.2} fill="#3a8ad8" /><circle cx={55.8} cy={58} r={1.2} fill="#3a8ad8" />
            <circle cx={45.1} cy={57.6} r={0.35} fill="#fff" /><circle cx={56.1} cy={57.6} r={0.35} fill="#fff" />
            <path d="M 45 66 Q 50 70.5 55 66 Q 50 68 45 66 Z" fill="#ffffff" stroke="#b8484a" strokeWidth={0.8} />
            <ellipse cx={41} cy={63} rx={2.4} ry={1.2} fill="#f08a8a" opacity={0.35} /><ellipse cx={59} cy={63} rx={2.4} ry={1.2} fill="#f08a8a" opacity={0.35} />
          </g>
        )}
        {/* el + altın kalp (göğüs hizasında) */}
        <path d="M 58 104 Q 58 94 64 92 Q 70 91 71 98 L 70 108 Z" fill={ten} stroke={O} strokeWidth={0.7} />
        <path d="M 72 94 C 72 90.5 67.5 90 67 93.5 C 66.5 90 62 90.5 62 94 C 62 97.5 67 100.5 67 102 C 67 100.5 72 97.5 72 94 Z" fill={altin} stroke={sol ? "#7a6a4a" : "#7a5410"} strokeWidth={0.7} />
        <path d="M 64 93 Q 65 91.6 66 93" stroke="#fff6d0" strokeWidth={0.6} fill="none" opacity={sol ? 0.3 : 0.9} />
      </g>
      <rect x={6} y={26} width={88} height={84} fill="none" stroke={O} strokeWidth={0.6} />
      {/* alt metin: okunmayan gövde yazısı (gri bantlar) + altın çizgi */}
      <path d="M 6 115 H 94" stroke={altin} strokeWidth={1.4} />
      {[120, 125, 130].map((y, i) => <rect key={y} x={10} y={y} width={i === 2 ? 52 : 80} height={2} rx={1} fill={sol ? "#bcb4a0" : "#9a9488"} />)}
      <circle cx={88} cy={130} r={4.2} fill="none" stroke={altin} strokeWidth={1} />
      <path d="M 86 130 l 1.4 1.6 l 3 -3.2" stroke={altin} strokeWidth={1} fill="none" />
      {hal === "brosur" ? <path d="M 50 0 V 140" stroke="#00000018" strokeWidth={1.2} /> : null}
      {sol ? (
        <g>
          {/* solma lekeleri, kat izleri, sararmış kenarlar, bantlar */}
          <rect x={0} y={0} width={100} height={140} fill="#d8c8a0" opacity={0.18} />
          <path d="M 50 0 V 140 M 0 70 H 100" stroke="#8a7a5a" strokeWidth={0.8} opacity={0.4} />
          {[[18, 120, 9], [80, 30, 6], [70, 104, 5]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#b8a070" opacity={0.18} />)}
          {[[-4, -3, -30], [88, -3, 30], [-4, 133, 30], [88, 133, -30]].map(([x, y, a], i) => <rect key={i} x={x} y={y} width={16} height={7} fill="#f4f0d8" opacity={0.75} stroke="#a89a7a" strokeWidth={0.4} transform={`rotate(${a} ${x + 8} ${y + 3.5})`} />)}
        </g>
      ) : null}
    </g>
  );
};

/* ---------------------------------------------------------------- fotoğraf */
export const Foto: React.FC<{ w: number; h: number; foto?: string; soluk?: number }> = ({ w, h, foto = "anneElbise", soluk = 0.15 }) => {
  const icx = 6, icy = 6, iw = 88, ih = 108;
  const anneTen = "#eec4a4", anneSac = "#3a2620", elb = "#7f9ab8", eceSac = "#5a3a24";
  return (
    <g transform={`scale(${w / 100} ${h / 130})`}>
      <rect x={0} y={0} width={100} height={130} fill="#f6f2ea" stroke={O} strokeWidth={1} />
      <rect x={icx} y={icy} width={iw} height={ih} fill="#9ab890" />
      <rect x={icx} y={icy} width={iw} height={46} fill="#c8dce0" />
      <ellipse cx={30} cy={52} rx={30} ry={14} fill="#7aa070" />
      <ellipse cx={82} cy={50} rx={22} ry={12} fill="#86a87a" />
      {foto === "anneElbise" || foto === "aile" ? (
        <g>
          {foto === "aile" ? (
            <g>
              {/* baba (yeleksiz, gömlekli, bıyık): sol */}
              <path d="M 10 114 Q 12 72 30 68 Q 44 72 46 114 Z" fill="#c8b48a" stroke={O} strokeWidth={0.8} />
              <ellipse cx={28} cy={54} rx={10} ry={12} fill="#e4b896" stroke={O} strokeWidth={0.8} />
              <path d="M 18 50 Q 20 40 28 40 Q 37 40 38 50 Q 32 45 18 50 Z" fill="#2a1c14" />
              <path d="M 23 59 Q 28 57 33 59" stroke="#2a1c14" strokeWidth={2} fill="none" />
              <path d="M 24 63 Q 28 65 32 63" stroke="#8a4a3a" strokeWidth={0.8} fill="none" />
            </g>
          ) : null}
          {/* anne: kâküllü küt saç, toz mavisi elbise, ben; kucağında küçük Ece */}
          <g transform={foto === "aile" ? "translate(16 0)" : undefined}>
            <path d="M 34 114 Q 34 76 54 72 Q 74 76 76 114 Z" fill={elb} stroke={O} strokeWidth={0.8} />
            <path d="M 48 72 Q 54 78 60 72" fill={anneTen} stroke={O} strokeWidth={0.5} />
            <path d="M 42 56 Q 41 38 54 37 Q 67 38 66 56 L 66 62 L 42 62 Z" fill={anneSac} />
            <ellipse cx={54} cy={56} rx={9.5} ry={11} fill={anneTen} stroke={O} strokeWidth={0.8} />
            <path d="M 44 50 Q 48 42 54 42 Q 61 42 64 50 Q 56 46 44 50 Z" fill={anneSac} />
            <path d="M 50 54 q 1.5 -1 3 0 M 56 54 q 1.5 -1 3 0" stroke="#2a1a14" strokeWidth={0.8} fill="none" />
            <path d="M 50.5 61 Q 54 64 57.5 61" stroke="#a84a4a" strokeWidth={0.9} fill="none" />
            <circle cx={59} cy={60.5} r={0.7} fill="#4a2a1a" />
            {/* küçük Ece (kucakta, at kuyruğu) */}
            <path d="M 58 112 Q 58 88 70 86 Q 80 88 80 112 Z" fill="#d8a83a" stroke={O} strokeWidth={0.7} />
            <ellipse cx={70} cy={78} rx={7} ry={8} fill="#f0c8a8" stroke={O} strokeWidth={0.7} />
            <path d="M 63 76 Q 63 68 70 68 Q 78 68 77 77 Q 72 72 63 76 Z" fill={eceSac} />
            <path d="M 77 72 Q 83 74 82 84" stroke={eceSac} strokeWidth={3} fill="none" strokeLinecap="round" />
            <path d="M 67 81.5 Q 70 83.5 73 81.5" stroke="#a84a4a" strokeWidth={0.8} fill="none" />
            <path d="M 66 77 h 2 M 72 77 h 2" stroke="#2a1a14" strokeWidth={0.8} />
            <path d="M 62 100 Q 68 96 74 100" stroke={anneTen} strokeWidth={4} fill="none" strokeLinecap="round" />
          </g>
        </g>
      ) : null}
      <rect x={icx} y={icy} width={iw} height={ih} fill="#e8d8b0" opacity={soluk} />
      <rect x={icx} y={icy} width={iw} height={ih} fill="none" stroke="#00000030" strokeWidth={0.6} />
    </g>
  );
};

/* ---------------------------------------------------------------- resim defteri */
export const ResimDefteri: React.FC<{ w: number; h: number; sayfa?: "cizim" | "bos" }> = ({ w, h, sayfa = "cizim" }) => {
  const kursun = "#3a3a44";
  const titrek = (pts: [number, number][], k: string) => {
    let d = `M ${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      const mx = (x0 + x1) / 2 + (random(`${k}x${i}`) - 0.5) * 2.4, my = (y0 + y1) / 2 + (random(`${k}y${i}`) - 0.5) * 2.4;
      d += ` Q ${mx.toFixed(1)} ${my.toFixed(1)} ${x1} ${y1}`;
    }
    return d;
  };
  return (
    <g transform={`scale(${w / 100} ${h / 120})`}>
      <rect x={0} y={4} width={100} height={116} fill="#f4efe0" stroke={O} strokeWidth={0.9} />
      {Array.from({ length: 12 }).map((_, i) => <g key={i}><circle cx={8 + i * 7.6} cy={4} r={2.2} fill="none" stroke="#7a7a82" strokeWidth={1.1} /></g>)}
      {sayfa === "cizim" ? (
        <g fill="none" stroke={kursun} strokeLinecap="round" strokeLinejoin="round">
          {/* büyük kare (iki kez üstünden geçilmiş) */}
          <path d={titrek([[14, 20], [88, 19], [87, 106], [13, 107], [14, 20]], "k1")} strokeWidth={1.4} />
          <path d={titrek([[15, 21.5], [86.5, 21], [86, 105], [14.5, 105.5], [15, 21.5]], "k2")} strokeWidth={0.8} opacity={0.6} />
          {/* üç yuvarlak (iç içe geçmiş) */}
          {[[38, 50, 16], [62, 50, 16], [50, 72, 16]].map(([x, y, r], i) => (
            <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.96} strokeWidth={1.2} transform={`rotate(${i * 11} ${x} ${y})`} />
          ))}
          {/* paralel çizgiler: karenin içinde çapraz, birbirine paralel, bastırılmış */}
          {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={titrek([[18 + i * 9, 102], [40 + i * 9, 26]], `p${i}`)} strokeWidth={0.75} opacity={0.75} />)}
          {/* ortada 7/24 (çocuksu, kalın, üstünden geçilmiş) */}
          <text x={50} y={64} textAnchor="middle" fontFamily="'Comic Sans MS', 'Patrick Hand', cursive" fontWeight={700} fontSize={14} fill={kursun} stroke="none">7/24</text>
          <text x={50.5} y={64.4} textAnchor="middle" fontFamily="'Comic Sans MS', 'Patrick Hand', cursive" fontWeight={700} fontSize={14} fill={kursun} stroke="none" opacity={0.45}>7/24</text>
        </g>
      ) : null}
    </g>
  );
};

/* ---------------------------------------------------------------- turuncu iş yeleği */
export const Yelek: React.FC<{ w: number; h: number; isim?: string; aski?: boolean; renk?: string; eski?: number }> = ({ w, h, isim = "SABRİ", aski = true, renk = "#e8701a", eski = 0.4 }) => {
  const g = "#b8541a";
  return (
    <g transform={`scale(${w / 60} ${h / 80})`}>
      {aski ? (
        <g>
          <path d="M 30 -6 Q 30 -12 34 -12 Q 38 -12 37 -8" stroke="#8a8a90" strokeWidth={1.4} fill="none" />
          <path d="M 30 -6 L 6 8 L 54 8 Z" stroke="#7a5a3a" strokeWidth={2} fill="none" strokeLinejoin="round" />
        </g>
      ) : null}
      {/* sol ve sağ ön panel (önü açık), arka iç görünür */}
      <path d="M 18 4 Q 30 10 42 4 L 46 76 L 14 76 Z" fill="#3a3a40" />
      <path d="M 18 4 L 6 10 Q 2 30 6 40 L 4 78 L 27 78 L 27 30 Q 24 16 18 4 Z" fill={renk} stroke={O} strokeWidth={1} strokeLinejoin="round" />
      <path d="M 42 4 L 54 10 Q 58 30 54 40 L 56 78 L 33 78 L 33 30 Q 36 16 42 4 Z" fill={renk} stroke={O} strokeWidth={1} strokeLinejoin="round" />
      {/* reflektör şeritler */}
      {[50, 62].map((y) => <g key={y}><path d={`M 5 ${y} L 27 ${y} L 27 ${y + 4} L 5 ${y + 4} Z`} fill="#c8ccd0" stroke={O} strokeWidth={0.5} /><path d={`M 33 ${y} L 55 ${y} L 55 ${y + 4} L 33 ${y + 4} Z`} fill="#c8ccd0" stroke={O} strokeWidth={0.5} /></g>)}
      {/* cep, isimlik */}
      <path d="M 37 40 h 12 v 7 h -12 Z" fill="none" stroke={g} strokeWidth={0.8} />
      <rect x={10} y={28} width={14} height={6} rx={0.8} fill="#f4f2ea" stroke={O} strokeWidth={0.5} />
      <text x={17} y={32.6} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={700} fontSize={3.6} fill="#1e1e22">{isim}</text>
      {/* eskime: solmuş lekeler, yırtık kenar */}
      {eski > 0 ? <g opacity={eski}>
        <ellipse cx={14} cy={66} rx={6} ry={4} fill="#a84a10" opacity={0.5} />
        <ellipse cx={46} cy={24} rx={4} ry={6} fill="#f8a060" opacity={0.5} />
        <path d="M 52 78 l 1 -4 l 2 3 l 1 -3" stroke={O} strokeWidth={0.6} fill="none" />
      </g> : null}
    </g>
  );
};

/* ---------------------------------------------------------------- kurallar kâğıdı */
export const SERVIS_KURALLARI = [
  "Servis kapısı yalnız personel kartıyla açılır.",
  "Hastalar ilaç odasına girmez.",
  "Personele ve diğer hastalara saygılı olunuz.",
  "Panjurlar 23:00'te iner, 07:30'da kalkar.",
];
const satirBol = (s: string, n: number) => {
  const k = s.split(" "); const out: string[] = []; let l = "";
  for (const w of k) { if ((l + " " + w).trim().length > n) { out.push(l.trim()); l = w; } else l = `${l} ${w}`; }
  if (l.trim()) out.push(l.trim());
  return out;
};
export const KuralKagidi: React.FC<{ w: number; h: number; baslik?: string; maddeler?: string[]; okunan?: number }> = ({ w, h, baslik = "SERVİS KURALLARI", maddeler = SERVIS_KURALLARI, okunan }) => {
  // B1 "KURALLAR" kâğıdının aynası (eşleşen kare): beyaz kâğıt, üstte bant, kırmızı başlık ve kırmızı numaralar, siyah kalın madde
  let y = 17;
  return (
    <g transform={`scale(${w / 60} ${h / 84})`}>
      <rect x={0.6} y={0.8} width={60} height={84} fill="#00000022" />
      <rect x={0} y={0} width={60} height={84} fill="#fbfaf6" stroke="#b8b4a8" strokeWidth={0.4} />
      <rect x={22} y={-2.2} width={16} height={5} fill="#efe6c0" opacity={0.85} transform="rotate(-2 30 0)" />
      <text x={30} y={10.5} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={4.6} letterSpacing={0.3} fill="#c8302a">{baslik}</text>
      <path d="M 16 12.6 H 44" stroke="#c8302a" strokeWidth={0.5} />
      {maddeler.map((m, i) => {
        const sat = satirBol(m, 25);
        const y0 = y + 2;
        y += sat.length * 5.2 + 3.4;
        return (
          <g key={i} opacity={okunan === undefined || okunan < 0 || okunan === i ? 1 : 0.5}>
            {okunan === i ? <rect x={6.5} y={y0 - 4} width={51} height={sat.length * 5.2 + 1.2} fill="#f6e27a" opacity={0.75} /> : null}
            <text x={3.2} y={y0} fontFamily="Arial, sans-serif" fontWeight={900} fontSize={4.0} fill="#c8302a">{i + 1}.</text>
            {sat.map((s2, j) => <text key={j} x={8.3} y={y0 + j * 5.2} fontFamily="Arial, sans-serif" fontWeight={700} fontSize={3.7} fill="#1a1a1a">{s2}</text>)}
          </g>
        );
      })}
      <text x={56} y={80.5} textAnchor="end" fontFamily="Arial, sans-serif" fontSize={2.6} fill="#6a6a64">7. Servis · Başhemşirelik</text>
    </g>
  );
};

/* ---------------------------------------------------------------- CCTV monitör içeriği */
export const CctvIcerik: React.FC<{ w: number; h: number; T: number; saat?: string; kanal?: string[]; id?: string; tek?: boolean }> = ({ w, h, T, saat = "03:00", kanal = ["7.SERVİS KOR.", "ODA 24", "BAHÇE", "GİRİŞ"], id = "cc", tek }) => {
  const W = 160, H = 100;
  const sn = Math.floor(T) % 60;
  const kare = (k: number, x: number, y: number, ww: number, hh: number) => {
    const cx = x + ww / 2, cy = y + hh * 0.42;
    const el: React.ReactNode[] = [];
    el.push(<rect key="b" x={x} y={y} width={ww} height={hh} fill={k === 2 ? "#6a6e6a" : "#7a7e7a"} />);
    if (k === 2) {
      // bahçe: çim, bank, sıra sıra küçük cüce silüetleri
      el.push(<rect key="c" x={x} y={y + hh * 0.45} width={ww} height={hh * 0.55} fill="#5a5e5a" />);
      el.push(<rect key="bn" x={x + ww * 0.55} y={y + hh * 0.55} width={ww * 0.3} height={hh * 0.06} fill="#3a3c3a" />);
      for (let i = 0; i < 7; i++) el.push(<path key={`g${i}`} d={`M ${x + ww * (0.12 + i * 0.055)} ${y + hh * 0.72} l ${ww * 0.012} ${-hh * 0.08} l ${ww * 0.012} ${hh * 0.08} Z`} fill="#2e302e" />);
    } else {
      // koridor perspektifi
      el.push(<path key="z" d={`M ${x} ${y + hh} L ${cx - ww * 0.08} ${cy + hh * 0.08} L ${cx + ww * 0.08} ${cy + hh * 0.08} L ${x + ww} ${y + hh} Z`} fill="#8a8e8a" />);
      el.push(<path key="t" d={`M ${x} ${y} L ${cx - ww * 0.08} ${cy - hh * 0.08} L ${cx + ww * 0.08} ${cy - hh * 0.08} L ${x + ww} ${y} Z`} fill="#9a9e9a" />);
      el.push(<rect key="u" x={cx - ww * 0.08} y={cy - hh * 0.08} width={ww * 0.16} height={hh * 0.16} fill="#b8bcb8" />);
      for (let i = 0; i < 3; i++) el.push(<path key={`k${i}`} d={`M ${x + ww * (0.08 + i * 0.1)} ${y + hh * (0.25 + i * 0.07)} v ${hh * (0.5 - i * 0.12)}`} stroke="#4a4e4a" strokeWidth={ww * 0.03} />);
      if (k === 1) el.push(<path key="y" d={`M ${x + ww * 0.6} ${y + hh * 0.8} h ${ww * 0.3} v ${-hh * 0.12} h ${-ww * 0.3} Z`} fill="#c8ccc8" />);
    }
    el.push(<text key="l" x={x + 2} y={y + 6} fontFamily="monospace" fontSize={5} fill="#e8f0e8">{`CAM ${k + 1}  ${kanal[k] ?? ""}`}</text>);
    return <g key={k}>{el}</g>;
  };
  return (
    <g transform={`scale(${w / W} ${h / H})`}>
      <defs><pattern id={`${id}s`} width={2} height={2} patternUnits="userSpaceOnUse"><rect width={2} height={1} fill="#000" opacity={0.18} /></pattern></defs>
      <rect x={0} y={0} width={W} height={H} fill="#0c0e0c" />
      {tek ? kare(1, 0, 0, W, H) : [0, 1, 2, 3].map((k) => kare(k, (k % 2) * (W / 2) + 0.5, Math.floor(k / 2) * (H / 2) + 0.5, W / 2 - 1, H / 2 - 1))}
      <rect x={0} y={0} width={W} height={H} fill={`url(#${id}s)`} />
      <rect x={0} y={((T * 40) % (H + 20)) - 10} width={W} height={6} fill="#ffffff" opacity={0.06} />
      <circle cx={W - 22} cy={H - 6} r={2.2} fill="#e8302a" opacity={Math.floor(T * 1.5) % 2 ? 1 : 0.25} />
      <text x={W - 18} y={H - 4} fontFamily="monospace" fontSize={5.4} fontWeight={700} fill="#f0f0f0">REC</text>
      <text x={3} y={H - 3.5} fontFamily="monospace" fontSize={5.4} fill="#f0f0f0">{`${saat}:${String(sn).padStart(2, "0")}`}</text>
    </g>
  );
};

/* ---------------------------------------------------------------- duvar saati */
export const SaatYuz: React.FC<{ r: number; saat: string; ev?: boolean; T?: number; dur?: boolean }> = ({ r, saat, ev, T = 0, dur }) => {
  const [hh, mm] = saat.split(":").map(Number);
  const ss = dur ? 0 : (T % 60);
  const ha = ((hh % 12) + mm / 60) * 30, ma = (mm + (dur ? 0 : ss / 60)) * 6, sa = ss * 6;
  return (
    <g>
      <circle cx={0} cy={0} r={r} fill={ev ? "#6a4422" : "#d8dcd8"} stroke={O} strokeWidth={r * 0.04} />
      <circle cx={0} cy={0} r={r * 0.86} fill={ev ? "#f2e8d0" : "#fbfbf6"} stroke={O} strokeWidth={r * 0.02} />
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i * 30 * Math.PI) / 180;
        return <path key={i} d={`M ${Math.sin(a) * r * 0.72} ${-Math.cos(a) * r * 0.72} L ${Math.sin(a) * r * 0.8} ${-Math.cos(a) * r * 0.8}`} stroke="#222" strokeWidth={r * (i % 3 ? 0.03 : 0.06)} />;
      })}
      <path d={`M 0 0 L ${Math.sin((ha * Math.PI) / 180) * r * 0.46} ${-Math.cos((ha * Math.PI) / 180) * r * 0.46}`} stroke="#1a1a1a" strokeWidth={r * 0.07} strokeLinecap="round" />
      <path d={`M 0 0 L ${Math.sin((ma * Math.PI) / 180) * r * 0.68} ${-Math.cos((ma * Math.PI) / 180) * r * 0.68}`} stroke="#1a1a1a" strokeWidth={r * 0.045} strokeLinecap="round" />
      {!dur ? <path d={`M ${-Math.sin((sa * Math.PI) / 180) * r * 0.15} ${Math.cos((sa * Math.PI) / 180) * r * 0.15} L ${Math.sin((sa * Math.PI) / 180) * r * 0.74} ${-Math.cos((sa * Math.PI) / 180) * r * 0.74}`} stroke="#c8302a" strokeWidth={r * 0.018} /> : null}
      <circle cx={0} cy={0} r={r * 0.05} fill="#1a1a1a" />
      <ellipse cx={-r * 0.3} cy={-r * 0.4} rx={r * 0.35} ry={r * 0.16} fill="#ffffff" opacity={0.25} transform={`rotate(-30 ${-r * 0.3} ${-r * 0.4})`} />
    </g>
  );
};
