/* =====================================================================================
 * 2D DÜNYA SETLERİ ARAYÜZÜ (GENEL; "sahne2d" insert'i kullanır). Her set dünya metresinde, verilen kamerayla çizer:
 *   arka     : en arkada (gök, duvarlar, zemin, duvara dayalı düz şeyler)
 *   nesneler : derinliğe göre KARAKTERLERLE birlikte sıralanan şeyler (tezgâh, buzdolabı, kasa, cüceler...) {d, n}
 *   on       : her şeyin önünde (kameraya çok yakın ön plan: bulanık şişe, kapı pervazı)
 *   isik     : ışık haritası (çarpma katmanı): karanlik 0..1 + kaynaklar (nokta: dünya noktası + yarıçap m; poli: dünya çokgeni)
 *   parlama  : ışık katmanından SONRA, ekran karışımıyla (ampul çekirdeği, buzdolabı içi, namlu alevi)
 *   karakter : karakter ışığı hazır ayarı + anahtar ışığın dünya noktası + düşen gölge
 * ===================================================================================== */
import type React from "react";
import type { Kamera2D, V3 } from "../engine/izdusum2d";
import type { KarakterIsik, DusenGolgeAyar } from "../engine/isik";
import type { Prm } from "../engine/anahtar";

export type Nesne2D = { d: number; n: React.ReactNode; ad?: string };
export type Isik2D =
  | { tur: "nokta"; p: V3; r: number; guc: number; renk?: string; elips?: number }
  | { tur: "poli"; pts: V3[]; guc: number; renk?: string; bulanik?: number; /** ekranda dışbükey zarf (ışık hacmi: kapı deliği + zemin yaması) */ zarf?: boolean };
export type KarakterIsikHazir = Omit<KarakterIsik, "anahtar"> & { anahtar: Omit<NonNullable<KarakterIsik["anahtar"]>, "kaynak"> };
export type SetCikti = {
  arka: React.ReactNode;
  nesneler: Nesne2D[];
  on?: React.ReactNode;
  isik?: { karanlik: number; renk: string; kaynaklar: Isik2D[] };
  parlama?: React.ReactNode;
  karakter: { hazir: KarakterIsikHazir; anahtar: (w: [number, number]) => V3; golge: (w: [number, number]) => DusenGolgeAyar | false; pus?: { renk: string; k: number; ust?: number } | false };
  /** CSS renk filtresi (film tonu) */
  film?: string;
  /** B20: renk katmanları (ışık haritasından sonra, karışım kipiyle): ten tonunu bozmadan sahneye duygu rengi verir (hue-rotate YERİNE) */
  ton?: { renk: string; k: number; mod?: string }[];
};
export type SetFn = (c: Kamera2D, T: number, f: number, p: Prm) => SetCikti;
