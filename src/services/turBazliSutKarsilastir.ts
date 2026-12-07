import { Hayvan, HayvanTuru } from '../types/ahir';

export interface TurSutKarsilastirma {
  tur: HayvanTuru;
  hayvanSayisi: number;
  bugunkuToplamLitre: number;
  buHaftaLitre: number;
  gecenHaftaLitre: number;
  haftalikDegisimYuzde: number | null;
  buAyLitre: number;
  gecenAyLitre: number;
  aylikDegisimYuzde: number | null;
}

function bugununTarihAnahtari(date: Date = new Date()): string {
  const yil = date.getFullYear();
  const ay = String(date.getMonth() + 1).padStart(2, '0');
  const gun = String(date.getDate()).padStart(2, '0');
  return `${yil}-${ay}-${gun}`;
}

function gunFarkiHesapla(tarihStr: string, bugun: Date): number {
  const [yil, ay, gun] = tarihStr.split('-').map(Number);
  if (!yil || !ay || !gun) return Number.POSITIVE_INFINITY;
  const kayitTarihi = new Date(yil, ay - 1, gun);
  const bugunSifir = new Date(bugun.getFullYear(), bugun.getMonth(), bugun.getDate());
  const msFark = bugunSifir.getTime() - kayitTarihi.getTime();
  return Math.floor(msFark / (1000 * 60 * 60 * 24));
}

function yuzdeDegisimHesapla(simdikiToplam: number, oncekiToplam: number): number | null {
  if (oncekiToplam <= 0) return null;
  const fark = ((simdikiToplam - oncekiToplam) / oncekiToplam) * 100;
  return Number(fark.toFixed(1));
}

export function turBazliSutKarsilastir(
  hayvanlar: Hayvan[],
  referansTarih: Date = new Date()
): TurSutKarsilastirma[] {
  const turler: HayvanTuru[] = ['İnek', 'Koyun', 'Keçi', 'Buzağı'];
  const bugunAnahtar = bugununTarihAnahtari(referansTarih);

  return turler.map((tur) => {
    const buTurHayvanlar = hayvanlar.filter((h) => h.tur === tur);
    let bugunkuToplamLitre = 0;
    let buHaftaLitre = 0;
    let gecenHaftaLitre = 0;
    let buAyLitre = 0;
    let gecenAyLitre = 0;

    for (const h of buTurHayvanlar) {
      for (const k of h.sutKayitlari ?? []) {
        if (k.tarih === bugunAnahtar) {
          bugunkuToplamLitre += k.litre;
        }

        const gunFarki = gunFarkiHesapla(k.tarih, referansTarih);
        if (gunFarki >= 0 && gunFarki < 7) {
          buHaftaLitre += k.litre;
        } else if (gunFarki >= 7 && gunFarki < 14) {
          gecenHaftaLitre += k.litre;
        }

        if (gunFarki >= 0 && gunFarki < 30) {
          buAyLitre += k.litre;
        } else if (gunFarki >= 30 && gunFarki < 60) {
          gecenAyLitre += k.litre;
        }
      }
    }

    return {
      tur,
      hayvanSayisi: buTurHayvanlar.length,
      bugunkuToplamLitre: Number(bugunkuToplamLitre.toFixed(1)),
      buHaftaLitre: Number(buHaftaLitre.toFixed(1)),
      gecenHaftaLitre: Number(gecenHaftaLitre.toFixed(1)),
      haftalikDegisimYuzde: yuzdeDegisimHesapla(buHaftaLitre, gecenHaftaLitre),
      buAyLitre: Number(buAyLitre.toFixed(1)),
      gecenAyLitre: Number(gecenAyLitre.toFixed(1)),
      aylikDegisimYuzde: yuzdeDegisimHesapla(buAyLitre, gecenAyLitre),
    };
  });
}